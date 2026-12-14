"""Runs a BART with one layer and one attention head on NumPy alone, which saves
installing PyTorch for a model of 3 MB.
"""

import json
from pathlib import Path

import numpy as np
from safetensors.numpy import load_file

START, END = 1, 2


class TinyBart:
    def __init__(self, folder: Path):
        self._weights = load_file(folder / "model.safetensors")
        config = json.loads((folder / "config.json").read_text())
        self.max_length = config["max_position_embeddings"]

    def generate(self, ids: list[int]) -> list[int]:
        """The likeliest next token, one at a time, until the end."""
        memory = self._run("encoder", ids)
        out = [START]
        while len(out) < self.max_length:
            last = self._run("decoder", out, memory)[-1]
            scores = self._weights["model.shared.weight"] @ last
            scores += self._weights["final_logits_bias"][0]
            is_full = len(out) == self.max_length - 1
            out.append(END if is_full else int(scores.argmax()))
            if out[-1] == END:
                break
        return out

    def _run(self, side: str, ids: list[int], memory: np.ndarray | None = None):
        tokens = self._weights["model.shared.weight"][ids]
        # the first two positions are never used
        positions = self._weights[f"model.{side}.embed_positions.weight"]
        x = self._norm(
            tokens + positions[2 : len(ids) + 2], f"model.{side}.layernorm_embedding"
        )

        layer = f"model.{side}.layers.0"
        # the decoder must not look ahead of where it is
        attended = self._attend(x, x, f"{layer}.self_attn", causal=memory is not None)
        x = self._norm(x + attended, f"{layer}.self_attn_layer_norm")
        if memory is not None:
            attended = self._attend(x, memory, f"{layer}.encoder_attn")
            x = self._norm(x + attended, f"{layer}.encoder_attn_layer_norm")
        widened = _gelu(self._linear(x, f"{layer}.fc1"))
        return self._norm(
            x + self._linear(widened, f"{layer}.fc2"), f"{layer}.final_layer_norm"
        )

    def _attend(self, x, context, name: str, causal: bool = False):
        query = self._linear(x, f"{name}.q_proj")
        key = self._linear(context, f"{name}.k_proj")
        value = self._linear(context, f"{name}.v_proj")

        scores = query @ key.T / np.sqrt(query.shape[-1])
        if causal:
            ahead = np.triu(np.ones(scores.shape, bool), 1)
            scores = np.where(ahead, -np.inf, scores)
        weights = np.exp(scores - scores.max(-1, keepdims=True))
        weights /= weights.sum(-1, keepdims=True)
        return self._linear(weights @ value, f"{name}.out_proj")

    def _linear(self, x, name: str):
        return x @ self._weights[f"{name}.weight"].T + self._weights[f"{name}.bias"]

    def _norm(self, x, name: str):
        centred = x - x.mean(-1, keepdims=True)
        scaled = centred / np.sqrt(x.var(-1, keepdims=True) + 1e-5)
        return scaled * self._weights[f"{name}.weight"] + self._weights[f"{name}.bias"]


def _gelu(x: np.ndarray) -> np.ndarray:
    # NumPy has no erf, this approximation of it is good to seven decimals
    z = x / np.sqrt(2)
    t = 1 / (1 + 0.3275911 * np.abs(z))
    series = t * (
        0.254829592
        + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))
    )
    return 0.5 * x * (1 + np.sign(z) * (1 - series * np.exp(-z * z)))

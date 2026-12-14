import importlib.util

import pytest

from unbound_audiobooks.lib.kitten import KittenClient


@pytest.fixture(scope="module")
def client():
    client = KittenClient()
    client.speak("Hello.", "Eleanor")
    return client


def test_does_without_pytorch():
    assert importlib.util.find_spec("torch") is None


# as the library says them with PyTorch, which tells that ours does the same
@pytest.mark.parametrize(
    "word, phonemes",
    [
        ("Klausenburgh", "klˈɔzənbˌɜɹɡ"),
        ("Buda-Pesth", "bˈudə pˈɛsθ"),
        ("hendl", "hˈɛndᵊl"),
        ("Carpathians", "kɑɹpˈAθiənz"),
    ],
)
def test_pronounces_words_it_has_no_dictionary_for(client, word, phonemes):
    fallback = client._model.frontend.g2p("en").fallback

    assert fallback.say(word) == (phonemes, "BART")

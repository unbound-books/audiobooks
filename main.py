from fastapi import FastAPI

app = FastAPI(title="Unbound Audiobooks")


@app.get("/")
def read_root():
    return {"message": "Hello from Unbound Audiobooks"}

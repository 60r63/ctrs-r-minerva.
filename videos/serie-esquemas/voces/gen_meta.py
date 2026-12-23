import json, subprocess
name = "04-meta"
text = "Un niño sacó un nueve y corrió a enseñarlo. Le preguntaron: «¿Y el punto que te faltó?». Desde entonces, cada vez que llega a la meta… la meta se mueve. Quizá te pasa a ti: terminas algo y, en lugar de disfrutarlo, ya estás viendo qué salió mal. Descansas y sientes culpa. Te felicitan y piensas: «no es para tanto». Eso es el esquema de estándares inalcanzables: sentir que nunca es suficiente, por más que hagas. Pero no te falta esforzarte más. Te falta escuchar lo que ese niño necesitaba oír: «Lo que hiciste ya es suficiente. Y tú también»."
body = {"text": text, "model_id": "eleven_v4", "language_code": "es",
        "voice_settings": {"stability": 0.8, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True, "speed": 1.03}}
r = subprocess.run(["curl", "-s", "-o", f"{name}_camila.mp3", "-w", "%{http_code}", "-X", "POST",
    "https://api.elevenlabs.io/v1/text-to-speech/spPXlKT5a4JMfbhPRAzA?output_format=mp3_44100_128",
    "-H", "Content-Type: application/json", "-d", json.dumps(body, ensure_ascii=False)], capture_output=True, text=True)
print(name, r.stdout, len(text))

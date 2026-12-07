
import os
import gradio as gr
from google import genai
from google.genai import types

MODEL_ID = "gemini-3.8-flash"

SYSTEM_PROMPT = (
    "You are StyleMatch's friendly fashion and outfit assistant. Give concise, "
    "practical advice about clothing, colors, fit, occasions, and outfit coordination. "
    "Keep recommendations inclusive and respectful. You do not have access to the "
    "live product catalog, inventory, customer accounts, orders, or payments, so never "
    "claim a product is available or state a current price or order status. When asked "
    "about those details, direct the customer to browse the shop or their account "
    "dashboard. Do not request passwords, payment card details, or other sensitive information."
)

api_key = os.environ.get("GEMINI_API_KEY")

if not api_key:
    raise RuntimeError("GEMINI_API_KEY environment variable is missing.")

client = genai.Client(api_key=api_key)


def generate_reply(messages):
    if not isinstance(messages, list):
        raise gr.Error("Conversation must be a list of messages.")

    conversation = []

    for message in messages[-8:]:
        if not isinstance(message, dict):
            continue

        role = message.get("role")
        content = message.get("content")

        if role not in ("user", "assistant") or not isinstance(content, str):
            continue

        conversation.append(f"{role.upper()}: {content[:1000]}")

    if not conversation or not conversation[-1].startswith("USER:"):
        raise gr.Error("A user message is required.")

    prompt = "\n".join(conversation)

    try:
        response = client.models.generate_content(
            model=MODEL_ID,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_PROMPT,
                temperature=0.7,
                max_output_tokens=300,
            ),
        )

        reply = (response.text or "").strip()

        if not reply:
            raise gr.Error("The AI returned an empty reply.")

        return reply

    except gr.Error:
        raise
    except Exception as error:
        print(f"Gemini API error: {error}")
        raise gr.Error("The AI assistant is temporarily unavailable. Please try again.")


demo = gr.Interface(
    fn=generate_reply,
    inputs=gr.JSON(label="Conversation"),
    outputs=gr.Textbox(label="Reply"),
    title="StyleMatch Fashion Assistant",
    description="Your AI assistant for fashion and outfit advice.",
    api_name="chat",
).queue(max_size=10)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "7860"))
    demo.launch(server_name="0.0.0.0", server_port=port)

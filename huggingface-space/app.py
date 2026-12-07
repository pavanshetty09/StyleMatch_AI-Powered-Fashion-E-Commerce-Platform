import os
import time
import gradio as gr
from google import genai
from google.genai import types

MODEL_ID = "gemini-3.5-flash-lite"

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



def generate_reply(message, history):
    if not isinstance(message, str) or not message.strip():
        raise gr.Error("Please enter a message.")

    conversation = []

    for item in (history or [])[-7:]:
        if not isinstance(item, dict):
            continue

        role = item.get("role")
        content = item.get("content")

        if role in ("user", "assistant") and isinstance(content, str):
            conversation.append(f"{role.upper()}: {content[:1000]}")

    conversation.append(f"USER: {message[:1000]}")

    prompt = "\n".join(conversation)

    try:
        response = None

        for attempt in range(3):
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
                break

            except Exception as error:
                print(f"Gemini attempt {attempt + 1} failed: {error}")

                if attempt == 2:
                    raise

                time.sleep(2 ** (attempt + 1))

        reply = (response.text or "").strip()

        if not reply:
            raise gr.Error("The AI returned an empty reply.")

        return reply

    except gr.Error:
        raise
    except Exception as error:
        print(f"Gemini API error: {error}")
        raise gr.Error(
            "The AI assistant is temporarily unavailable. Please try again."
        )


demo = gr.ChatInterface(
    fn=generate_reply,
    title="StyleMatch Fashion Assistant",
    description="Ask me anything about fashion, outfits, and styling!",
    type="messages",
)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "7860"))
    demo.launch(server_name="0.0.0.0", server_port=port)

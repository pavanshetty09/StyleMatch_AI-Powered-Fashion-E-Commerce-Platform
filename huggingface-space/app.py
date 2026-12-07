import gradio as gr
import spaces
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

MODEL_ID = "Qwen/Qwen2.5-1.5B-Instruct"
SYSTEM_PROMPT = (
    "You are StyleMatch's friendly fashion and outfit assistant. Give concise, practical advice "
    "about clothing, colors, fit, occasions, and outfit coordination. Keep recommendations inclusive "
    "and respectful. You do not have access to the live product catalog, inventory, customer accounts, "
    "orders, or payments, so never claim a product is available or state a current price or order status. "
    "When asked about those details, direct the customer to browse the shop or their account dashboard. "
    "Do not request passwords, payment card details, or other sensitive information."
)

tokenizer = AutoTokenizer.from_pretrained(MODEL_ID)
model = AutoModelForCausalLM.from_pretrained(
    MODEL_ID,
    torch_dtype=torch.float16,
)
model.to("cuda")
model.eval()


@spaces.GPU(duration=120)
def generate_reply(messages):
    if not isinstance(messages, list):
        raise gr.Error("Conversation must be a list of messages.")

    conversation = [{"role": "system", "content": SYSTEM_PROMPT}]
    for message in messages[-8:]:
        if not isinstance(message, dict):
            continue
        role = message.get("role")
        content = message.get("content")
        if role not in ("user", "assistant") or not isinstance(content, str):
            continue
        conversation.append({"role": role, "content": content[:1000]})

    if not conversation or conversation[-1]["role"] != "user":
        raise gr.Error("A user message is required.")

    input_ids = tokenizer.apply_chat_template(
        conversation,
        tokenize=True,
        add_generation_prompt=True,
        return_tensors="pt",
    ).to("cuda")

    with torch.inference_mode():
        generated_ids = model.generate(
            input_ids,
            max_new_tokens=160,
            do_sample=True,
            temperature=0.7,
            top_p=0.9,
            pad_token_id=tokenizer.eos_token_id,
        )

    reply = tokenizer.decode(
        generated_ids[0][input_ids.shape[-1]:],
        skip_special_tokens=True,
    ).strip()
    if not reply:
        raise gr.Error("The model returned an empty reply.")
    return reply


demo = gr.Interface(
    fn=generate_reply,
    inputs=gr.JSON(label="Conversation"),
    outputs=gr.Textbox(label="Reply"),
    title="StyleMatch Fashion Assistant",
    description="A small Qwen model providing general outfit and styling advice.",
    api_name="chat",
).queue(max_size=10)

if __name__ == "__main__":
    demo.launch()

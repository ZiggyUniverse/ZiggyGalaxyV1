import { useState } from "react";
import ZiggyWhisper from "./ZiggyWhisper";

export default function CognitiveConsole() {

    const [message, setMessage] = useState("");
    const [reply, setReply] = useState("");
    const [thinking, setThinking] = useState(false);

    async function sendMessage() {

        if (!message.trim() || thinking) return;

        const userMessage = message;

        setMessage("");
        setThinking(true);
        setReply("");

        try {

            const response = await fetch("/api/ziggy/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    message: userMessage
                })
            });

            if (!response.ok) {
                throw new Error(`Server ${response.status}`);
            }

            const data = await response.json();

            let text = "";

            if (typeof data === "string") {
                text = data;
            }
            else if (typeof data.response === "string") {
                text = data.response;
            }
            else if (typeof data.reply === "string") {
                text = data.reply;
            }
            else if (typeof data.message === "string") {
                text = data.message;
            }
            else {
                text = JSON.stringify(data, null, 2);
            }

            setReply(text);

        }
        catch (err: any) {

            console.error(err);

            setReply(
                "Connection to Ziggy was interrupted."
            );

        }

        setThinking(false);

    }

    return (

        <>

            <ZiggyWhisper
                message={reply}
                thinking={thinking}
            />

            <div className="ziggy-console">

                <input
                    value={message}
                    placeholder="Ask Ziggy anything..."
                    onChange={(e)=>setMessage(e.target.value)}
                    onKeyDown={(e)=>{
                        if(e.key==="Enter"){
                            sendMessage();
                        }
                    }}
                />

                <button onClick={sendMessage}>

                    ➜

                </button>

            </div>

        </>

    );

}



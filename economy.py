from backend.logger import logger
from backend.ai.openai_client import openai_reasoner
from backend.agent.memory import memory


class ZiggyConversation:


    def __init__(self):

        logger.info(
            "Ziggy Conversation Core online."
        )




    def chat(
        self,
        message:str
    ):


        try:


            if not message:


                return {

                    "message":
                    "Awaiting input."

                }




            recent_memory = memory.recall(limit=8)
            result = openai_reasoner.converse(
                message,
                context={"recent_memory": recent_memory},
            )
            memory.remember("conversation", {"operator": message, "response": result})
            return {


                "response":

                result,


                "mode":

                "conversation",


                "status":

                "online"


            }





        except Exception as e:


            logger.error(

                f"Conversation error: {e}"

            )


            return {


                "response":

                "Conversation core recovered.",


                "error":

                str(e)

            }





ziggy_conversation = ZiggyConversation()



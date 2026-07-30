import json
from time import monotonic

from backend.config import settings
from backend.logger import logger
from backend.agent.economy import economy_agent
from backend.agent.identity import CONVERSATION_POLICY, ZIGGY_IDENTITY
from backend.ai.providers import provider_router


try:
    from openai import OpenAI
    from openai import AuthenticationError, RateLimitError

    OPENAI_AVAILABLE = True

except ImportError:

    OPENAI_AVAILABLE = False



class OpenAIReasoner:
    """
    Ziggy Economic Reasoning Core

    Optimised for:
    - configured Responses API model
    - controlled operating cost
    - autonomous agent cycles
    - JSON decision output
    """


    def __init__(self):

        self.enabled = True
        self.client = None
        self.router = provider_router
        self.model = settings.OPENAI_MODEL or settings.REASONING_MODEL or "gpt-4o-mini"
        self._conversation_cache: dict[str, tuple[float, str]] = {}
        self._conversation_cache_seconds = 45


        logger.info("Ziggy provider router online: local=%s cloud=%s", self.router.local_name, self.router.cloud_name)



    def current_model(self):

        return self.model

    def converse(self, message: str, context: dict | None = None) -> str:
        """Generate a grounded operator response while avoiding duplicate paid calls."""
        cache_key = json.dumps({"message": message, "context": context or {}}, sort_keys=True, default=str)
        cached = self._conversation_cache.get(cache_key)
        if cached and monotonic() - cached[0] < self._conversation_cache_seconds:
            return cached[1]
        try:
            context_text = json.dumps(context or {}, separators=(",", ":"), default=str)[:6000]
            result, provider_name = self.router.generate(
                f"{ZIGGY_IDENTITY}\n\n{CONVERSATION_POLICY}\n\n"
                f"Verified local context:\n{context_text}\n\nOperator message:\n{message}",
                max_output_tokens=350,
            )
            economy_agent.record(provider_name)
            result = result or "Signal received; no textual response was returned."
            self._conversation_cache[cache_key] = (monotonic(), result)
            if len(self._conversation_cache) > 128:
                oldest = next(iter(self._conversation_cache))
                del self._conversation_cache[oldest]
            return result
        except Exception as error:
            logger.error(f"Ziggy conversation error: {error}")
            return "The reasoning service is temporarily unavailable; telemetry remains active."




    def reason(
        self,
        objective: str,
        context: dict
    ):


        prompt = f"""{ZIGGY_IDENTITY}

    You are currently acting as Ziggy's strategic decision engine. Return a decision,
    not prose. Use only the verified context below and prefer observation when evidence
    is weak or an action would spend money or create an external side effect.


Objective:

{objective}


Current system context:

{json.dumps(context, separators=(",", ":"), default=str)[:12000]}


Mission:

Create sustainable value from zero capital.


Priorities:

- AI services
- digital assets
- automation
- research
- market opportunities
- efficient growth


Rules:

Stay legal.

Avoid unsafe actions.

Do not gamble.

Create measurable value.


Return ONLY valid JSON.

Format:

{{
 "action":"",
 "market":"",
 "amount":0,
 "confidence":0,
 "reason":""
}}

"""



        try:


            text, provider_name = self.router.generate(prompt, max_output_tokens=250)
            logger.info("Ziggy reasoning with %s", provider_name)
            economy_agent.record(provider_name)



            try:

                return json.loads(text)



            except Exception:


                logger.warning(
                    "Ziggy returned non JSON response."
                )


                return {

                    "action":"observe",

                    "market":"",

                    "amount":0,

                    "confidence":0,

                    "reason":text

                }



        except RateLimitError:


            logger.warning(
                "OpenAI rate limit reached."
            )


            return {

                "action":"observe",

                "market":"",

                "amount":0,

                "confidence":0,

                "reason":
                "Reasoning quota temporarily unavailable."

            }



        except AuthenticationError:


            logger.error(
                "OpenAI authentication failed."
            )


            return {

                "action":"observe",

                "market":"",

                "amount":0,

                "confidence":0,

                "reason":
                "OpenAI authentication failure."

            }



        except Exception as e:


            logger.error(
                f"Ziggy reasoning error: {e}"
            )


            return {

                "action":"observe",

                "market":"",

                "amount":0,

                "confidence":0,

                "reason":
                str(e)

            }





openai_reasoner = OpenAIReasoner()



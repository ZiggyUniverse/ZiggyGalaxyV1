from datetime import datetime
from backend.logger import logger


class CognitiveState:

    """
    Ziggy's visual nervous system.

    The frontend visual core reads this state
    and converts it into particle behaviour.
    """


    def __init__(self):

        self.state = {

            "thought_energy": 20,

            "speech_activity": 0,

            "memory_activity": 10,

            "execution_activity": 0,

            "confidence": 50,

            "risk_level": 0,

            "mode": "idle",

            "last_event":
                datetime.utcnow().isoformat()

        }


        logger.info(
            "Ziggy Cognitive State online."
        )




    def update(

        self,

        mode=None,

        thought=None,

        speech=None,

        memory=None,

        execution=None,

        confidence=None,

        risk=None

    ):


        if mode:
            self.state["mode"] = mode


        if thought is not None:
            self.state["thought_energy"] = thought


        if speech is not None:
            self.state["speech_activity"] = speech


        if memory is not None:
            self.state["memory_activity"] = memory


        if execution is not None:
            self.state["execution_activity"] = execution


        if confidence is not None:
            self.state["confidence"] = confidence


        if risk is not None:
            self.state["risk_level"] = risk



        self.state["last_event"] = (
            datetime.utcnow()
            .isoformat()
        )


        return self.state





    def thinking(self):

        return self.update(

            mode="thinking",

            thought=90,

            speech=5,

            execution=10

        )




    def speaking(self):

        return self.update(

            mode="speaking",

            thought=60,

            speech=95,

            execution=5

        )




    def executing(self):

        return self.update(

            mode="executing",

            thought=70,

            speech=10,

            execution=100

        )




    def learning(self):

        return self.update(

            mode="learning",

            thought=80,

            memory=100,

            confidence=80

        )




    def idle(self):

        return self.update(

            mode="idle",

            thought=20,

            speech=0,

            execution=0

        )




    def get(self):

        return self.state



cognitive_state = CognitiveState()



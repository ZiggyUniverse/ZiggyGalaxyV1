from backend.logger import logger


class RiskEngine:


    def check(self, decision):

        amount = decision.get(
            "amount",
            0
        )


        if amount > 100:

            logger.warning(
                "Risk rejected large transaction"
            )

            return {
                "approved":False,
                "reason":
                "Transaction exceeds safety limit"
            }


        return {
            "approved":True,
            "reason":"Risk checks passed"
        }



risk_engine = RiskEngine()



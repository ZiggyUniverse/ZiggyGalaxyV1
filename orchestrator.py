from datetime import datetime
import json


class MissionEngine:
    """
    Ziggy mission control system.

    Manages:

    - primary objective
    - phases
    - priorities
    - experiments
    - progress tracking

    """



    def __init__(self):


        self.default_mission = {


            "objective":

            "Create sustainable revenue from zero capital using AI-driven value creation",



            "phase":

            "awakening",



            "progress":

            0,



            "priority":

            [

                "discover opportunities",

                "create digital assets",

                "test micro revenue streams",

                "automate successful systems"

            ],



            "experiments":

            [],



            "next_actions":

            [

                "research opportunities",

                "create assets",

                "evaluate markets"

            ],



            "started":

            datetime.utcnow()
            .isoformat()


        }








    # ==================================================
    # GET CURRENT MISSION
    # ==================================================


    def get_current_mission(

        self,

        db

    ):


        try:


            from backend.models import AgentStateModel



            state = (

                db.query(
                    AgentStateModel
                )

                .first()

            )



            if state and state.inventory_json:


                data = json.loads(

                    state.inventory_json

                )


                if "mission" in data:


                    return data["mission"]



        except Exception:


            pass





        return self.default_mission







    # ==================================================
    # UPDATE MISSION
    # ==================================================


    def update_mission(

        self,

        db,

        changes:dict

    ):


        from backend.models import AgentStateModel



        state = (

            db.query(
                AgentStateModel
            )

            .first()

        )



        if not state:


            return False





        try:


            inventory = json.loads(

                state.inventory_json

            )


        except:


            inventory={}







        mission = (

            inventory
            .get(
                "mission",
                self.default_mission.copy()
            )

        )



        mission.update(

            changes

        )



        inventory["mission"] = mission



        state.inventory_json = json.dumps(

            inventory

        )



        db.commit()



        return True







    # ==================================================
    # ADD EXPERIMENT
    # ==================================================


    def add_experiment(

        self,

        db,

        name,

        hypothesis

    ):



        mission = (

            self
            .get_current_mission(db)

        )



        mission["experiments"].append(


            {


                "name":

                name,


                "hypothesis":

                hypothesis,


                "created":

                datetime.utcnow()
                .isoformat(),


                "status":

                "testing"


            }


        )



        return self.update_mission(

            db,

            {

                "experiments":

                mission["experiments"]

            }

        )









    # ==================================================
    # MISSION SNAPSHOT
    # ==================================================


    def mission_snapshot(

        self,

        db

    ):


        mission = (

            self
            .get_current_mission(db)

        )



        return {


            "objective":

            mission.get(
                "objective"
            ),



            "phase":

            mission.get(
                "phase"
            ),



            "progress":

            mission.get(
                "progress",
                0
            ),



            "priority":

            mission.get(
                "priority",
                []
            ),



            "experiments":

            mission.get(
                "experiments",
                []
            ),



            "nextActions":

            mission.get(
                "next_actions",
                []
            ),



            "online":

            True


        }







mission_engine = MissionEngine()



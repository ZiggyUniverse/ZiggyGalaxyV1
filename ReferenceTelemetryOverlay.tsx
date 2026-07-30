import React from "react";


interface MissionControlProps {

    state:any;

}



export default function MissionControl({

    state

}:MissionControlProps){



    const mission =

        state?.mission
        ||
        {};



    const objective =

        mission.objective
        ||

        "Autonomous economic discovery";



    const progress =

        mission.progress
        ||

        0;



    const phase =

        mission.phase
        ||

        "Strategic Analysis";



    const goals =

        mission.goals
        ||

        [

            "Discover profitable opportunities",

            "Generate digital assets",

            "Optimise micro-income streams",

            "Increase autonomous capability"

        ];





    const strategies =

        state?.activeStrategies
        ||

        [

            "AI Opportunity Discovery",

            "Algorithmic Asset Creation",

            "Economic Intelligence"

        ];







return (

<section className="panel mission-panel">



    <div className="panel-title">


        <div>


            <h2>

                🎯 Mission Control

            </h2>


            <span>

                Strategic Intelligence Layer

            </span>


        </div>



        <div className="badge">


            <span className="live-dot"></span>


            {

            state?.isAgentRunning

            ?

            "EXECUTING"

            :

            "STANDBY"

            }


        </div>



    </div>






    <div className="mission-core">



        <div className="mission-objective">


            <label>

                PRIMARY OBJECTIVE

            </label>


            <h3>

                {objective}

            </h3>



            <p>

                Ziggy continuously analyses,
                creates and optimises strategies
                designed to increase economic output.

            </p>


        </div>






        <div className="mission-status">


            <div className="status-block">


                <span>

                    CURRENT PHASE

                </span>


                <strong>

                    {phase}

                </strong>


            </div>




            <div className="status-block">


                <span>

                    CONFIDENCE

                </span>


                <strong>

                    {progress}%

                </strong>


            </div>


        </div>


    </div>






    <div className="mission-progress">


        <div

        className="mission-progress-bar"

        style={{

            width:
            `${progress}%`

        }}

        />


    </div>








    <div className="mission-columns">





        <div className="mission-box">


            <h3>

                🧠 ACTIVE OBJECTIVES

            </h3>



            {

            goals.map(

                (goal:string,index:number)=>(

                <div

                className="mission-item"

                key={index}

                >


                    <span>

                        ✓

                    </span>


                    {goal}


                </div>


                )

            )

            }



        </div>







        <div className="mission-box">


            <h3>

                ⚡ ACTIVE ENGINES

            </h3>



            {

            strategies.map(

                (item:string,index:number)=>(

                <div

                className="mission-item"

                key={index}

                >


                    <span>

                        ◈

                    </span>


                    {item}


                </div>

                )

            )

            }



        </div>





    </div>





</section>


);


}



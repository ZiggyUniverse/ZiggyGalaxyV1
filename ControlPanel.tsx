import React from "react";


interface AgentHeaderProps {

    state:any;

}



export default function AgentHeader({
    state
}:AgentHeaderProps){


    const running =
        state?.isAgentRunning;



    const mission =
        state?.mission?.objective
        ||
        "Economic intelligence initialization";



    const balance =
        Number(
            state?.balanceGBP || 0
        )
        .toFixed(2);



    const earnings =
        Number(
            state?.dailyEarnings || 0
        )
        .toFixed(2);



    const deals =
        state?.totalDeals
        ||
        0;



    const block =
        state?.alchemy?.latestBlock
        ||
        state?.alchemyTelemetry?.blockNumber
        ||
        0;



    return (

<div className="agent-header">



    {/* ==========================
        ZIGGY IDENTITY
    =========================== */}


    <div className="ziggy-identity">


        <div className="reactor">


            <div className="reactor-ring">

            </div>


            <div className="reactor-core">

                Z

            </div>


        </div>



        <div>


            <h1>

                ZIGGYMAX

            </h1>



            <p className="subtitle">

                Intelligence between thought and action

            </p>



            <div className="status-row">


                <span
                className={
                    running
                    ?
                    "live-dot"
                    :
                    "live-dot offline"
                }
                />


                <span>

                    {
                    running
                    ?
                    "AUTONOMOUS ONLINE"
                    :
                    "STANDBY MODE"
                    }

                </span>


            </div>



        </div>


    </div>







    {/* ==========================
        ECONOMIC CORE
    =========================== */}



    <div className="economic-core">



        <div className="metric">


            <span>

                CAPITAL

            </span>


            <strong>

                £{balance}

            </strong>


        </div>




        <div className="metric">


            <span>

                TODAY

            </span>


            <strong>

                £{earnings}

            </strong>


        </div>




        <div className="metric">


            <span>

                DEALS

            </span>


            <strong>

                {deals}

            </strong>


        </div>



    </div>







    {/* ==========================
        INTELLIGENCE STATUS
    =========================== */}



    <div className="intelligence-panel">



        <div className="intel-line">


            <span>

                🧠 MODEL

            </span>


            <strong>

                GPT-5 REASONING

            </strong>


        </div>




        <div className="intel-line">


            <span>

                ⛓ BLOCKCHAIN

            </span>


            <strong>

                {
                block
                ?
                `ETH #${block}`
                :
                "SCANNING"
                }

            </strong>


        </div>





        <div className="intel-line">


            <span>

                🎯 MISSION

            </span>


            <strong className="mission-text">

                {mission}

            </strong>


        </div>



    </div>





</div>


    );

}



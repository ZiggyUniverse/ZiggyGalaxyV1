import React from "react";


interface StatsCardsProps {

    state:any;

}



function Card({

    title,

    value,

    subtitle,

    icon,

    status

}:any){


    return (

        <div className="stat-card fade-in">


            <div className="stat-header">


                <span className="stat-icon">

                    {icon}

                </span>


                <span className="stat-title">

                    {title}

                </span>


            </div>




            <div className="stat-value">

                {value}

            </div>



            <div className="stat-footer">


                <span>

                    {subtitle}

                </span>



                {
                status &&
                (

                    <span
                    className={
                        status
                    }>

                        ●

                    </span>

                )
                }


            </div>



        </div>

    );

}





export default function StatsCards({

    state

}:StatsCardsProps){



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




    const target =

        Number(
            state?.dailyTarget || 0
        )
        .toFixed(2);




    const uptime =

        Math.floor(

            Number(
                state?.uptimeSeconds || 0
            )

            /

            3600

        );




    const strategies =

        state?.activeStrategies?.length
        ||
        0;




    const opportunities =

        state?.mission?.opportunities
        ||
        state?.mission?.opportunityCount
        ||
        0;




    return (

<section className="stats-grid">



<Card

    title="AVAILABLE CAPITAL"

    value={`£${balance}`}

    subtitle="Autonomous treasury"

    icon="💷"

    status="positive"

/>




<Card

    title="DAILY GENERATION"

    value={`£${earnings}`}

    subtitle={`Target £${target}`}

    icon="⚡"

    status="positive"

/>





<Card

    title="INTELLIGENCE UPTIME"

    value={`${uptime}h`}

    subtitle="Continuous operation"

    icon="🧠"

    status="positive"

/>






<Card

    title="ACTIVE STRATEGIES"

    value={strategies}

    subtitle="Economic engines running"

    icon="♟️"

    status="warning"

/>






<Card

    title="DISCOVERED OPPORTUNITIES"

    value={opportunities}

    subtitle="Market radar"

    icon="🎯"

    status="positive"

/>






<Card

    title="RISK PROFILE"

    value={

        state?.riskProfile
        ||
        "Adaptive"

    }

    subtitle="Dynamic optimisation"

    icon="🛡️"

    status="warning"

/>



</section>

    );

}



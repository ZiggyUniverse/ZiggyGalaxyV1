import React from "react";


interface RevenueEngineProps {

    state:any;

}





const revenueStreams = [

    {

        name:"Algorithmic Digital Assets",

        icon:"🎨",

        status:"BUILDING",

        description:
        "Procedural assets, collections and automated creative experiments."

    },


    {

        name:"AI Micro Services",

        icon:"🤖",

        status:"ANALYSING",

        description:
        "Small automated services designed for recurring revenue."

    },


    {

        name:"Market Intelligence",

        icon:"📊",

        status:"SCANNING",

        description:
        "Finding inefficiencies and emerging opportunities."

    },


    {

        name:"Blockchain Opportunities",

        icon:"⛓",

        status:"MONITORING",

        description:
        "Tracking digital ecosystems and asset opportunities."

    }

];







function StreamCard({

    stream

}:any){


return (

<div className="revenue-stream">


    <div className="stream-icon">

        {stream.icon}

    </div>



    <div className="stream-info">


        <h3>

            {stream.name}

        </h3>


        <p>

            {stream.description}

        </p>


    </div>




    <div className="stream-status">

        {stream.status}

    </div>



</div>

);


}








export default function RevenueEngine({

    state

}:RevenueEngineProps){



const balance =

    state?.balanceGBP

    ??

    0;



const earnings =

    state?.dailyEarnings

    ??

    0;



const target =

    state?.dailyTarget

    ??

    0;







return (

<section className="panel revenue-panel">



<div className="panel-title">


    <div>


        <h2>

            💷 Revenue Engine

        </h2>


        <span>

            Autonomous Economic Optimisation

        </span>


    </div>



    <div className="badge">

        📈 ACTIVE

    </div>


</div>







<div className="economic-grid">



<div className="economic-card">


<span>

CURRENT CAPITAL

</span>


<strong>

£{balance}

</strong>


</div>






<div className="economic-card">


<span>

DAILY OUTPUT

</span>


<strong>

£{earnings}

</strong>


</div>






<div className="economic-card">


<span>

TARGET VELOCITY

</span>


<strong>

£{target}

</strong>


</div>




</div>









<div className="stream-container">


<h3>

ACTIVE ECONOMIC EXPERIMENTS

</h3>



{

revenueStreams.map(

(stream,index)=>(


<StreamCard

key={index}

stream={stream}

/>


)

)


}



</div>









<div className="growth-engine">


<h3>

ZIGGY ECONOMIC PRINCIPLE

</h3>


<p>

Compound small wins. 
Test many ideas.
Measure outcomes.
Scale successful systems.

</p>


</div>







</section>


);


}



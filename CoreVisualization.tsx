import React from "react";


interface AgentNetworkProps {

    state:any;

}



const agents = [

    {

        name:"Research Intelligence",

        role:"Market Discovery",

        icon:"🔎",

        description:
        "Scans markets, trends and emerging opportunities."

    },


    {

        name:"Creative Laboratory",

        role:"Asset Generation",

        icon:"🎨",

        description:
        "Creates algorithmic designs, digital assets and NFT concepts."

    },


    {

        name:"Economic Engine",

        role:"Profit Optimisation",

        icon:"💷",

        description:
        "Evaluates strategies and maximises expected returns."

    },


    {

        name:"Blockchain Intelligence",

        role:"Web3 Analysis",

        icon:"⛓",

        description:
        "Monitors blockchain activity and digital ecosystems."

    },


    {

        name:"Memory Guardian",

        role:"Knowledge Preservation",

        icon:"🧬",

        description:
        "Maintains historical context and learned behaviour."

    },


    {

        name:"Risk Controller",

        role:"Safety Analysis",

        icon:"🛡️",

        description:
        "Evaluates risks and validates decisions."

    }

];







function AgentCard({

    agent

}:any){


return (

<div className="agent-node">



    <div className="agent-icon">

        {agent.icon}

    </div>



    <div className="agent-info">


        <h3>

            {agent.name}

        </h3>



        <span>

            {agent.role}

        </span>



        <p>

            {agent.description}

        </p>



    </div>




    <div className="agent-status">


        <span className="live-dot"></span>


        ACTIVE


    </div>



</div>

);


}







export default function AgentNetwork({

    state

}:AgentNetworkProps){



return (

<section className="panel agent-network-panel">



<div className="panel-title">


    <div>


        <h2>

            🤖 Agent Network

        </h2>


        <span>

            Distributed Intelligence Architecture

        </span>


    </div>



    <div className="badge">

        ⚡ 6 ACTIVE AGENTS

    </div>



</div>







<div className="network-grid">


{

agents.map(

(agent,index)=>(


<AgentCard

key={index}

agent={agent}

/>


)

)

}


</div>






<div className="network-core">


<div className="core-circle">

Z

</div>


<p>

All specialist agents report to the Ziggy
economic reasoning core.

</p>


</div>





</section>

);


}



import React from "react";


interface MemoryCoreProps {

    state:any;

}





function MemoryItem({

    title,

    value,

    icon

}:any){


return (

<div className="memory-item">


    <div className="memory-icon">

        {icon}

    </div>


    <div>


        <span>

            {title}

        </span>


        <strong>

            {value}

        </strong>


    </div>


</div>

);


}







export default function MemoryCore({

    state

}:MemoryCoreProps){



    const mission =

        state?.mission?.objective

        ||

        "Learning economic patterns";



    const thoughts =

        state?.thoughts?.length

        ||

        0;




    const transactions =

        state?.transactions?.length

        ||

        0;





    const strategies =

        state?.activeStrategies?.length

        ||

        0;






return (

<section className="panel memory-panel">



<div className="panel-title">


    <div>


        <h2>

            🧬 Memory Core

        </h2>


        <span>

            Persistent Intelligence Layer

        </span>


    </div>



    <div className="badge">

        💾 ACTIVE

    </div>



</div>








<div className="memory-grid">



<MemoryItem

icon="🧠"

title="Recorded Thoughts"

value={`${thoughts} cognitive events`}

/>



<MemoryItem

icon="📈"

title="Economic History"

value={`${transactions} transactions`}

/>



<MemoryItem

icon="⚙️"

title="Learned Strategies"

value={`${strategies} active models`}

/>



<MemoryItem

icon="🎯"

title="Current Knowledge"

value={mission}

/>



</div>








<div className="memory-status">


<h3>

LONG TERM OBJECTIVE

</h3>



<p>

Ziggy continuously stores decisions,
observations and outcomes to improve
future economic strategies.

</p>




<div className="memory-stream">


<span>

MEMORY SYNCHRONISATION

</span>



<div className="memory-bar">


<div></div>


</div>


</div>



</div>





</section>

);


}



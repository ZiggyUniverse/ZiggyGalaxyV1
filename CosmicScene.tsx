import { useEffect, useState } from "react";


interface Memory {

    id:number;

    time:string;

    category:string;

    title:string;

    content:string;

    importance:number;

    tags:string;

}



export default function BrainPanel(){


    const [
        memories,
        setMemories
    ] = useState<Memory[]>([]);


    const [
        summary,
        setSummary
    ] = useState<any>(null);


    const [
        search,
        setSearch
    ] = useState("");



    async function loadBrain(){


        try {


            const memoryResponse =
                await fetch(
                    "/api/brain/memory"
                );


            const memoryData =
                await memoryResponse.json();



            setMemories(
                memoryData.memories || []
            );



            const summaryResponse =
                await fetch(
                    "/api/brain/summary"
                );


            const summaryData =
                await summaryResponse.json();


            setSummary(
                summaryData
            );



        }
        catch(error){

            console.error(
                "Brain connection failed",
                error
            );

        }


    }



    useEffect(()=>{


        loadBrain();



        const timer =
            setInterval(
                loadBrain,
                10000
            );


        return ()=>clearInterval(timer);


    },[]);





    const filtered =
        memories.filter(
            m =>
            JSON.stringify(m)
            .toLowerCase()
            .includes(
                search.toLowerCase()
            )
        );





    return (


<div className="brain-panel">


    <div className="brain-header">


        <div className="brain-core">


            <div className="pulse">
            </div>


        </div>



        <div>


            <h1>
                ZIGGY COGNITIVE CORE
            </h1>


            <p>
                Autonomous memory and strategic intelligence network
            </p>


        </div>


    </div>





    <div className="brain-stats">


        <div>

            <span>
                Memories
            </span>

            <strong>
                {summary?.total_memories || 0}
            </strong>

        </div>



        <div>

            <span>
                Intelligence Nodes
            </span>

            <strong>
                {
                Object.keys(
                    summary?.categories || {}
                ).length
                }
            </strong>

        </div>



        <div>

            <span>
                Status
            </span>

            <strong className="online">

                ONLINE

            </strong>


        </div>


    </div>







    <div className="brain-search">


        <input

            placeholder="
            Search Ziggy memory...
            "

            value={search}

            onChange={
                e =>
                setSearch(
                    e.target.value
                )
            }

        />


    </div>








    <div className="memory-grid">



        {
        filtered.map(memory=>(


            <div
            className="memory-card"
            key={memory.id}
            >



                <div className="memory-top">


                    <span>
                        {memory.category}
                    </span>


                    <small>

                        {
                        Math.round(
                            memory.importance*100
                        )
                        }%

                    </small>


                </div>




                <h3>
                    {memory.title}
                </h3>



                <p>

                    {memory.content}

                </p>




                <footer>

                    {memory.tags}

                </footer>



            </div>


        ))
        }



    </div>



</div>


    )

}



import { useState } from "react";


interface AgentControlsProps {
  state: any;
  refresh: () => void;
  compact?: boolean;
}


export default function AgentControls({
  state,
  refresh,
  compact = false
}: AgentControlsProps) {

  const isRunning = state?.isAgentRunning ?? false;
  const [loading, setLoading] = useState(false);



  async function callAgent(endpoint:string) {


    try {

      setLoading(true);


      await fetch(endpoint, {
        method:"POST"
      });


      refresh();


    } catch(error) {


      console.error(
        "Ziggy command failed:",
        error
      );


    } finally {


      setLoading(false);


    }

  }




  return (

    <section className={`controls-panel ${compact ? 'controls-panel-compact' : ''}`}>


      <div className="panel-header">


        <h2>
          ⚙️ Agent Controls
        </h2>


        <span>
          {isRunning ? "RUNNING" : "PAUSED"}
        </span>


      </div>




      <div className="control-grid">


        <button
          disabled={loading}
          onClick={() =>
            callAgent(
              "/api/agent/wake"
            )
          }
        >

          ⚡ Wake Ziggy

        </button>



        <button
          disabled={loading}
          onClick={() =>
            callAgent(
              "/api/agent/tick"
            )
          }
        >

          🧠 Think Now

        </button>




        <button
          disabled={loading}
          onClick={() =>
            callAgent(
              "/api/agent/toggle-running"
            )
          }
        >

          ⏯ Toggle Agent

        </button>




        <button
          disabled={loading}
          onClick={refresh}
        >

          🔄 Refresh

        </button>



      </div>


    </section>

  );

}



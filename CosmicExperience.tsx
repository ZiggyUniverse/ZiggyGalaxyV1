import React from "react";


interface BlockchainPanelProps {

    state:any;

}







function ChainMetric({

    title,

    value,

    icon

}:any){


return (

<div className="chain-metric">


    <div className="chain-icon">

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








export default function BlockchainPanel({

    state

}:BlockchainPanelProps){





const telemetry =

    state?.alchemyTelemetry

    ||

    {};





const wallet =

    state?.walletAddress

    ||

    "Not connected";






return (

<section className="panel blockchain-panel">





<div className="panel-title">


    <div>


        <h2>

            ⛓ Blockchain Intelligence

        </h2>


        <span>

            Digital Asset Infrastructure

        </span>


    </div>



    <div className="badge">


        {

        telemetry.active

        ?

        "CONNECTED"

        :

        "STANDBY"

        }


    </div>



</div>








<div className="wallet-box">


    <span>

        ACTIVE WALLET

    </span>



    <strong>

        {wallet}

    </strong>



</div>







<div className="chain-grid">



<ChainMetric

icon="🧱"

title="LATEST BLOCK"

value={

telemetry.blockNumber
||
0

}

/>






<ChainMetric

icon="⛽"

title="GAS PRICE"

value={

`${

telemetry.gasPriceGwei
||
0

} Gwei`

}

/>







<ChainMetric

icon="💎"

title="ETH BALANCE"

value={

telemetry.walletBalanceEth
||
0

}

/>





<ChainMetric

icon="🌐"

title="NETWORK"

value="Ethereum Mainnet"

/>





</div>








<div className="asset-status">


<h3>

DIGITAL ASSET ENGINE

</h3>


<div className="asset-row">


<span>

NFT CREATION

</span>


<strong>

READY

</strong>


</div>




<div className="asset-row">


<span>

SMART CONTRACTS

</span>


<strong>

MONITORING

</strong>


</div>





<div className="asset-row">


<span>

PAYMENT ROUTING

</span>


<strong>

AVAILABLE

</strong>


</div>




</div>







</section>


);


}



function Hello()
{
    return (
        <p style={{textAlign:"left"}}>Hello</p>
    );
}

function Ocean(props)
{
     return (
        <div style={{
            textAlign:"left"
         }}>
        <h4>Name:{props.name}</h4>
        <h4>Process:{props.process}</h4>
        </div>
    );
}
function Mammal()
{
    return (
         <Ocean name="Whale"
         process="Whale is the cute and bigest Mammal"></Ocean>
    );

}
function aquatic() {
    return (
        <>
        <h1><b>Aquatic</b></h1>
        <div style={{display:"flex",gap:"20px"}}>
            <p
            style={{textAlign:"justify"}}
            >
                An aquatic ecosystem or environment refers to any body of water—such as oceans, 
                rivers, lakes, and wetlands—and the biological communities that live within them. It is divided into biotic (living organisms) and abiotic 
                (non-living physical and chemical) components
                Dive into the mesmerizing aquatic realm where life first began! This hidden universe teems with a vibrant tapestry of aquatic animals
                 navigating entirely different ecosystems—from sunlit coral reefs to the mysterious ocean trenches. It is a world governed by a delicate balance 
                 of survival and adaptation.Whether you want to write a story about an adventurous marine creature,
                a story exploring hidden aquatic ecosystems, or an environmental tale about protecting our waters, I can help you build the perfect narrative!
            </p>
            <img style={{width:150}} 
            src="https://images.ctfassets.net/h67z7i6sbjau/71RZ0RTqGCEqoW1mXN6KTg/03e6889cdaf20b6d5faafaa2b0564a6f/aquatecture-hero-no-embed-1x1.jpg?fm=webp&q=85"
            alt="Aquatic"/>
        </div>
        <Hello></Hello>
        <Mammal></Mammal>
        </>
          
    );
}
export default aquatic;
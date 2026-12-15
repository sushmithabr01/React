import { useEffect } from "react";
function Data(){
  useEffect(
      ()=>{
        console.log("Good Night");
      },[]
  );
  return(
    <h1>Good Night</h1>
  );
}
export default Data;


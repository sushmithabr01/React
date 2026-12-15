import UserContext from "./context";
import Recieve from "./recieve.jsx";

function Variant()
{
    return(
        <UserContext.Provider value="Shiva">
            <Recieve></Recieve>
          </UserContext.Provider>
    );
}
export default Variant; 
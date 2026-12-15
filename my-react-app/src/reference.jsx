import {useRef} from "react";
function Refer(){
    const inputref = useRef();
    const ruby = ()=>{
        inputref.current.focus();
    };
    return (
        <div><label>Name:</label>
            <input  ref={inputref} type="text"/>
            <button onClick={ruby}>Enter</button>
        </div>

    );
}
export default Refer;
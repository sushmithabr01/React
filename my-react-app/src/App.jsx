function app() {
  const name="Animal";
  let num1 = 32;
  let num2 = 12;
  let num = num1+num2;
  let age=20;
  let userage=24;
  
  return (
    <>
    
    <h1 style={{color:"blue"}}>Page for {name}</h1>
    <div style={{display:"flex"}}>
    <img style={{width:180}}
    src="https://i.pinimg.com/736x/0e/c3/82/0ec3828b49ca3918c30ff9eda951708e.jpg"
     alt="Animal" />
    <p  className="Creatures">animal lives in forest ,
      the lion is the only king,
      it only rules the forest <b>{num }orders</b>
      animals are diffent kinds like carni,omni,herbivores,multicellular,  
      defined by their ability to breathe oxygen,eukaryotic organisms within the kingdom Animalia,
       move autonomously, and consume organic material. Emerging over 539 million years ago,
       this diverse kingdom encompasses over 1.5 million described species ranging from microscopic organisms to the blue whale.
       The classic tale of "The Elephant and the Tailor" is a famous fable teaching a valuable lesson about the golden rule.
       The story follows a kind-hearted elephant who visits a tailor’s shop every day. The friendly tailor always shares a treat with him. 
       One day, however, the tailor is in a bad mood. Instead of offering food, he pricks the elephant’s sensitive trunk with a needle.
       The elephant leaves in pain, but he is a famously smart animal with an exceptional memory. Wanting to teach the tailor a lesson, 
       the elephant visits a muddy pond and fills his trunk with dirty water. Returning to the shop, he sprays the muddy water all over the tailor and his clean,
        freshly stitched clothes. The tailor deeply regrets his unkind actions, realizing that hurting others will only lead to trouble
        An "elephant short story" can refer to a quick, classic fable with a moral lesson or a modern piece of literary fiction. 
        The most popular tale is the classic bedtime story "The Elephant and the Ant", which teaches that even the smallest creatures deserve respect
    </p>
    </div>
    {
      (userage>age)?<p> User Logged IN</p>:
      <p>Invalid Age</p>
    } <button onDoubleClick={() =>{
    alert("Warning")
  }} style={{width:"fit-content"}}>Danger</button>
    </>
  );
}
export default app;
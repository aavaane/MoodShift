import { ArrowRight, Brain, Compass, HeartHandshake, Sprout, Sparkles } from "lucide-react";

const spaces = [
  { icon: HeartHandshake, title: "Connect", text: "Find your people, talk things through and share a little of life." },
  { icon: Compass, title: "Discover", text: "A fresh quote, a laugh or a fascinating fact for your day." },
  { icon: Brain, title: "My Mind", text: "Check in, journal privately and notice how you are feeling." },
  { icon: Sprout, title: "My Growth", text: "Turn small intentions into gentle, achievable daily steps." },
  { icon: Sparkles, title: "Ask Me AI", text: "Think through choices with a warm, practical AI companion." },
];

export default function Home() {
  return <main className="shell">
    <nav className="nav"><a className="brand" href="/">mood<span>shift</span><i>✳</i></a><a className="navLink" href="#spaces">Explore spaces <ArrowRight size={15}/></a></nav>
    <section className="hero">
      <div className="eyebrow"><span/> YOUR SPACE TO PAUSE, CONNECT & GROW</div>
      <h1>A little shift<br/><em>can change your day.</em></h1>
      <p className="intro">A softer place for real conversations, curious minds and the small steps that help you feel more like you.</p>
      <a className="cta" href="#spaces">Find your space <ArrowRight size={17}/></a>
      <div className="note">Made for every version of you. <span>♡</span></div>
    </section>
    <section id="spaces" className="spaces">
      <div className="sectionHead"><div className="eyebrow">A PLACE FOR ALL YOUR SIDES</div><h2>What do you need today?</h2></div>
      <div className="grid">{spaces.map(({icon: Icon,title,text})=><article className="card" key={title}><div className="icon"><Icon size={21}/></div><h3>{title}</h3><p>{text}</p><span className="cardArrow"><ArrowRight size={16}/></span></article>)}</div>
    </section>
    <footer>moodshift ✳ <span>A work in progress, built with care.</span></footer>
  </main>;
}

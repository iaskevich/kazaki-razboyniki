// The match clock runs from 06:00 to 06:00 in 110 seconds.
// All quantities are sampled directly, including after a reconnect or photo pause.
const sat=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const t=sat(x);return t*t*(3-2*t)};
export function climate(match,rules,season=0){
 const t=match.transit||0,cycle=t%110,mid=cycle%55;
 const forced=rules.kind==='night'||match.event==='Лунная ночь';
 const night=forced||cycle>=55;
 const angle=Math.PI*(forced?.5-.39*Math.cos(t*Math.PI/55+1.25):mid/55);
 const height=Math.sin(angle);
 const day=smooth((Math.sin(cycle*Math.PI/55)+.12)/.31);
 const dim=forced?1:1-day;
 const rain=rules.weather===1||match.event==='Ливень';
 const snow=rules.weather===3;
 const since=Math.max(0,t-(match.lastRain??-100));
 const fill=.39+.61*smooth(((rain?t:match.lastRain??t)-(match.rainStart??0))/9);
 const water=rain?fill:fill*(1-smooth(since/31));
 const cover=snow?.21+.79*smooth(t/49):season===2?.86:0;
 return {night,dim,height,angle,rain,snow,season:snow?2:season,water,
  pack:cover*(1-water*.81),film:rain?1:1-smooth(since/14),
  lamps:match.black?0:smooth((dim-.02)/.72),time:t}
}

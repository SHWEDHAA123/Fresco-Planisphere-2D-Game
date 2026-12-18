const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const W=800,H=600,CX=400,CY=310,R=170,TAU=Math.PI*2;
const SH={
 'Orion':{p:[[-.5,-.8],[.5,-.8],[-.15,0],[0,0],[.15,0],[-.5,.8],[.5,.8]],l:[[0,2],[1,4],[2,3],[3,4],[2,5],[4,6]],f:'Orion: the three belt stars point toward Sirius.'},
 'Big Dipper':{p:[[-1,.2],[-.6,.1],[-.2,.2],[.2,0],[.3,-.5],[.9,-.5],[.9,.1]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,3]],f:'Big Dipper: the bowl’s outer stars point to Polaris.'},
 'Cassiopeia':{p:[[-1,-.3],[-.5,.4],[0,-.2],[.5,.4],[1,-.3]],l:[[0,1],[1,2],[2,3],[3,4]],f:'Cassiopeia: a W that circles Polaris opposite the Dipper.'},
 'Crux':{p:[[0,-1],[0,1],[-.7,.1],[.7,-.1]],l:[[0,1],[2,3]],f:'Crux: the Southern Cross guides sailors toward the south pole.'},
 'Lyra':{p:[[0,-.9],[-.4,.1],[.4,.1],[-.4,.9],[.4,.9]],l:[[0,1],[0,2],[1,2],[1,3],[3,4],[2,4]],f:'Lyra: home of Vega, one of the brightest stars in the sky.'},
 'Cygnus':{p:[[0,-1],[0,0],[0,1],[-.9,-.2],[.9,-.2]],l:[[0,2],[3,4]],f:'Cygnus: the Northern Cross flies along the Milky Way.'},
 'Scorpius':{p:[[-.9,-.6],[-.6,-.3],[-.3,-.1],[0,0],[.3,.2],[.5,.6],[.9,.7],[.9,.3]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7]],f:'Scorpius: the red star Antares marks the scorpion’s heart.'},
 'Gemini':{p:[[-.5,-1],[.5,-1],[-.5,0],[.5,0],[-.5,1],[.5,1]],l:[[0,2],[2,4],[1,3],[3,5],[0,1]],f:'Gemini: Castor and Pollux are the twin stars.'}
};
const LV=[
 {names:['Orion','Big Dipper','Cassiopeia','Crux'],targets:['Orion','Big Dipper','Cassiopeia'],time:100,sent:[{x:200,v:55}],jump:0,title:'Guided starter'},
 {names:['Orion','Big Dipper','Cassiopeia','Crux','Lyra','Cygnus'],targets:['Lyra','Crux','Orion','Cygnus'],time:85,sent:[{x:150,v:80},{x:650,v:-65}],jump:13,title:'Advanced multi-node'},
 {names:['Orion','Big Dipper','Cassiopeia','Crux','Lyra','Scorpius'],targets:['Scorpius','Cassiopeia','Lyra','Big Dipper','Crux'],time:95,sent:[{x:150,v:85},{x:650,v:-70}],jump:12,title:'Crowded dome'},
 {names:['Orion','Big Dipper','Cassiopeia','Crux','Lyra','Scorpius','Gemini'],targets:['Gemini','Orion','Scorpius','Cassiopeia','Lyra'],time:100,sent:[{x:140,v:95},{x:660,v:-80}],jump:10,title:'Restless sentries'},
 {names:['Orion','Big Dipper','Cassiopeia','Crux','Lyra','Cygnus','Scorpius','Gemini'],targets:['Gemini','Cygnus','Scorpius','Orion','Lyra','Crux'],time:115,sent:[{x:130,v:90},{x:400,v:-75},{x:670,v:65}],jump:9,title:'The final sky'}
];

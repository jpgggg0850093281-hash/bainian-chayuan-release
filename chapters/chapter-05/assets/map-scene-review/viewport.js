function fitGameViewport(){
 const scale=Math.min(innerWidth/1280,innerHeight/900);
 document.documentElement.style.setProperty('--game-scale',String(scale));
}
addEventListener('resize',fitGameViewport);fitGameViewport();

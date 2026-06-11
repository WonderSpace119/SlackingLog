window.StressBuster = window.StressBuster || {};
(function(SB){
SB.Particles = {
  list: [],
  add: function(x, y, count, type) {
    const colors = {
      confetti: ['#E74C3C','#F39C12','#2ECC71','#3498DB','#9B59B6','#1ABC9C'],
      sparkle: ['#FFD700','#FFC125','#FFE4B5','#F0E68C'],
      burst:   ['#FF6B6B','#FFE66D','#4ECDC4','#FF69B4','#7B68EE','#00CED1'],
      calm:    ['#A8D8EA','#AA96DA','#FCBAD3','#FFFFD2']
    };
    const palette = colors[type] || colors.confetti;
    for(let i=0; i<count; i++){
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 180;
      const size = 3 + Math.random() * 7;
      this.list.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 30,
        life: 1,
        decay: 0.008 + Math.random() * 0.015,
        size: type==='sparkle' ? size*0.6 : size,
        color: palette[Math.floor(Math.random()*palette.length)],
        type: type||'confetti',
        rotation: Math.random()*360,
        rotSpeed: (Math.random()-0.5)*8
      });
    }
  },
  update: function(dt) {
    for(let i=this.list.length-1;i>=0;i--){
      const p=this.list[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 200 * dt;
      p.life -= p.decay;
      p.rotation += p.rotSpeed;
      if(p.life<=0) this.list.splice(i,1);
    }
  },
  render: function(ctx) {
    for(const p of this.list){
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation * Math.PI/180);
      ctx.globalAlpha = Math.max(0, p.life);
      if(p.type==='sparkle'){
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0,0,p.size,0,Math.PI*2);
        ctx.fill();
      } else if(p.type==='calm'){
        ctx.fillStyle = p.color;
        ctx.globalAlpha *= 0.3;
        ctx.beginPath();
        ctx.arc(0,0,p.size*1.5,0,Math.PI*2);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size/2,-p.size/4,p.size,p.size/2);
      }
      ctx.restore();
    }
  }
};
})(window.StressBuster);
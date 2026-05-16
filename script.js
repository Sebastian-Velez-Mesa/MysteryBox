document.addEventListener('DOMContentLoaded', () => {
    const boxWrapper = document.getElementById('box-wrapper');
    const itemDisplay = document.getElementById('item-display');
    const clockTick = document.getElementById('clock-tick');
    const creakSound = document.getElementById('creak-sound');
    const boxHit = document.getElementById('box-hit');
    const whispers = document.getElementById('whispers');

    let clickCount = 0;
    let isAnimating = false;

    // Start Audio
    document.body.addEventListener('click', function startAudio() {
        clockTick.volume = 0.2;
        whispers.volume = 0.1;
        clockTick.play().catch(() => {});
        whispers.play().catch(() => {});
        document.body.removeEventListener('click', startAudio);
    }, { once: true });

    // Dust particles
    const dustContainer = document.getElementById('dust-particles');
    for (let i = 0; i < 70; i++) {
        let p = document.createElement('div');
        p.className = 'particle';
        p.style.width = Math.random() * 4 + 'px';
        p.style.height = p.style.width;
        p.style.left = Math.random() * 100 + 'vw';
        p.style.top = Math.random() * 100 + 'vh';
        p.style.animationDelay = Math.random() * 20 + 's';
        p.style.animationDuration = (Math.random() * 15 + 15) + 's';
        dustContainer.appendChild(p);
    }

    // Realistic Blood Canvas Logic
    const canvas = document.getElementById('blood-canvas');
    const ctx = canvas.getContext('2d');
    let width, height;
    let drops = [];
    let bloodActive = false;

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    class BloodDrop {
        constructor() {
            this.x = Math.random() * width;
            this.y = -Math.random() * 100 - 50; // Start above screen
            this.length = Math.random() * 40 + 20;
            this.speed = Math.random() * 1.5 + 0.3; // Viscous, slow, irregular gravity
            this.width = Math.random() * 5 + 3;
            this.opacity = Math.random() * 0.7 + 0.3;
        }
        update() {
            this.y += this.speed;
            // Slightly alter path for viscosity
            this.x += (Math.random() - 0.5) * 0.5;
            
            if (this.y > height) {
                this.y = -Math.random() * 100;
                this.x = Math.random() * width;
            }
        }
        draw() {
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.x, this.y + this.length);
            ctx.lineWidth = this.width;
            ctx.strokeStyle = `rgba(70, 0, 0, ${this.opacity})`;
            ctx.lineCap = 'round';
            ctx.stroke();
            
            // Drip head (accumulated liquid)
            ctx.beginPath();
            ctx.arc(this.x, this.y + this.length, this.width/2 + 2, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(50, 0, 0, ${this.opacity + 0.2})`;
            ctx.fill();
        }
    }

    function initBlood() {
        if(bloodActive) return;
        bloodActive = true;
        // Create drops
        for(let i=0; i<40; i++) {
            drops.push(new BloodDrop());
        }
        animateBlood();
    }

    function animateBlood() {
        if(!bloodActive) return;
        
        // Proper way to create trails without darkening the whole screen:
        // Subtract alpha (fade to transparent) instead of painting black.
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = 'rgba(0, 0, 0, 0.05)'; 
        ctx.fillRect(0, 0, width, height);
        ctx.globalCompositeOperation = 'source-over';
        
        drops.forEach(d => {
            d.update();
            d.draw();
        });
        requestAnimationFrame(animateBlood);
    }

    const elements = [
        {
            html: `
                <img src="assets/broken_bottle.png" class="element-image">
                <h2 class="element-title">Symbolic Object — A Broken Whiskey Bottle</h2>
                <p class="element-text">The broken whiskey bottle represents the narrator’s addiction, violence, and psychological collapse. Alcohol transforms him from a loving man into someone cruel and destructive. The broken glass also symbolizes his fragmented mind and the irreversible damage he causes to himself and others.</p>
            `
        },
        {
            html: `
                <img src="assets/fragmented_mirror.png" class="element-image">
                <h2 class="element-title">Archetypal Representation — The Rebel</h2>
                <p class="element-text">The narrator represents the Rebel archetype because he rejects morality, domestic peace, and self-control. Instead of following social or ethical limits, he gives in to destructive impulses, violence, and chaos. His rebellion is not heroic; it becomes self-destructive and ends in guilt and madness.</p>
            `,
            glitch: true
        },
        {
            html: `
                <img src="assets/confession_paper.png" class="element-image" style="max-height: 250px;">
                <p class="quote-text">‘Tomorrow I die. Tomorrow I die, and today I want to tell the world what happened…’</p>
                <p class="element-text">This line reveals the narrator’s desperation and psychological instability. His speech creates a confessional tone, showing guilt, fear, and the need to explain his descent into madness before death.</p>
            `,
            blood: true
        },
        {
            html: `
                <div class="poem-text">
                    Black breaths break beneath my burning brain,<br>
                    Tick, tick the telltale terror taps again.<br>
                    Feral, foul, I feel the phantom’s stare,<br>
                    Scratch, scratch his shadow sinks me in despair.
                </div>
                <p class="element-text" style="margin-top: 20px;">This fragment reflects the narrator’s paranoia, guilt, and emotional decay. The repetitive sounds imitate the obsessive fear haunting his mind.</p>
            `
        },
        {
            html: `
                <div class="css-key-tag">237</div>
                <h2 class="element-title">Hypertextual Connection</h2>
                <div class="element-text" style="font-family: var(--font-handwriting); color: #c4bcae;">
                    <p>Both the narrator from The Black Cat and Jack Torrance from The Shining are men whose alcoholism destroys their minds and turns them violent.</p><br>
                    <p>Both become psychologically trapped inside dark domestic spaces connected to guilt, aggression, and madness.</p><br>
                    <p>Both represent the Rebel archetype because they reject emotional control and surrender to destructive impulses.</p>
                </div>
            `,
            endGame: true
        }
    ];

    boxWrapper.addEventListener('click', () => {
        if (isAnimating) return;

        if (clickCount >= elements.length) {
            isAnimating = true;
            
            // Cinematic Blackout
            whispers.volume = 1.0;
            creakSound.volume = 1.0;
            creakSound.currentTime = 0; creakSound.play();
            
            document.body.classList.add('blackout-active');
            
            setTimeout(() => {
                isAnimating = false;
                clickCount++; // State advances to wait for the reset click
            }, 6000); // Wait for the 6s fade
            return;
        }

        isAnimating = true;

        // Sounds
        boxHit.volume = 0.8;
        boxHit.currentTime = 0; boxHit.play();
        creakSound.volume = 0.6;
        creakSound.currentTime = 0; creakSound.play();

        // Environment cinematic reaction
        document.body.classList.add('tremble');
        boxWrapper.classList.add('reacting');
        boxWrapper.classList.remove('open'); // Shut it fast before reopening
        
        setTimeout(() => {
            document.body.classList.remove('tremble');
            boxWrapper.classList.remove('reacting');
            boxWrapper.classList.add('open'); // Box pops open!
        }, 500);

        // Fade out old element very slowly
        const currentItem = itemDisplay.querySelector('.literary-element');
        if (currentItem) {
            currentItem.style.opacity = '0';
            currentItem.style.transform = 'translateY(-30px)';
            setTimeout(() => currentItem.remove(), 2500); // Cinematic fade
        }

        // Cinematic delay before new element appears
        setTimeout(() => {
            const data = elements[clickCount];
            
            const newElement = document.createElement('div');
            newElement.className = 'literary-element';
            newElement.innerHTML = data.html;
            
            itemDisplay.appendChild(newElement);

            // Trigger reflow
            void newElement.offsetWidth;
            
            if(data.glitch) {
                document.body.classList.add('glitch-active');
                setTimeout(() => document.body.classList.remove('glitch-active'), 800);
            }

            if(data.blood) {
                document.body.classList.add('bloody');
                initBlood();
            }

            if(data.endGame) {
                whispers.volume = 0.5;
                clockTick.volume = 0.7;
            }

            // Reveal slowly
            setTimeout(() => {
                newElement.classList.add('visible');
                clickCount++;
                isAnimating = false;
            }, 800); // Wait in darkness before reveal

        }, currentItem ? 2000 : 800); // Long pause if there's already an item
    });

    // Reset experience on click during blackout
    document.getElementById('blackout-screen').addEventListener('click', () => {
        if (!isAnimating && clickCount > elements.length) {
            location.reload(); // Restarts the nightmare
        }
    });
});

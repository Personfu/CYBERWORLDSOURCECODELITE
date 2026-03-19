export class SceneOperationsDeck extends Phaser.Scene {
    constructor() {
        super('SceneOperationsDeck');
        this.logs = [];
        this.objective = 'Reach the terminal node and press E.';
    }

    create() {
        const w = this.scale.width;
        const h = this.scale.height;

        this.gridSize = 48;
        this.cameras.main.setBackgroundColor('#040914');
        this.drawDeck(w, h);

        this.operator = this.add.sprite(460, 310, 'operator').setOrigin(0.5);
        this.operator.play('idle', true); // If we have an idle anim later
        this.target = new Phaser.Math.Vector2(this.operator.x, this.operator.y);

        this.assets = [
            {
                id: 'soc-terminal',
                title: 'SOC Access Node',
                type: 'terminal',
                complete: false,
                sprite: this.add.sprite(170, 160, 'terminalNode').setOrigin(0.5).setAlpha(0.8)
            },
            {
                id: 'osint-cache',
                title: 'OSINT Data Reservoir',
                type: 'cache',
                complete: false,
                sprite: this.add.sprite(w - 140, h - 180, 'intelCache').setOrigin(0.5).setAlpha(0.8)
            }
        ];

        // Glow effects for nodes
        this.assets.forEach(a => {
            this.tweens.add({
                targets: a.sprite,
                alpha: 0.4,
                scaleX: 1.1,
                scaleY: 1.1,
                duration: 1000 + Math.random() * 500,
                yoyo: true,
                repeat: -1
            });
        });

        this.cursors = this.input.keyboard.createCursorKeys();
        this.interactKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);

        this.input.on('pointerdown', (pointer) => {
            this.target.set(
                Phaser.Math.Snap.To(pointer.x, this.gridSize),
                Phaser.Math.Snap.To(pointer.y, this.gridSize)
            );
            this.pushLog('SYS', `Operator vector updated: [${Math.round(this.target.x)}, ${Math.round(this.target.y)}]`);
        });

        this.addHUD(w, h);
        
        this.indicator = this.add.circle(this.target.x, this.target.y, 6, 0x00e8ff, 0.4)
            .setStrokeStyle(2, 0xffffff, 0.3)
            .setVisible(false);

        this.pushLog('BOOT', 'CyberWorld Lite environment initialized.');
        this.pushLog('SEC', 'SOC protocols activated. Encryption depth: 4096-bit.');
    }

    addHUD(w, h) {
        this.hud = {
            fps: this.add.text(w - 110, h - 30, 'FPS: 0', { fontFamily: 'VT323', fontSize: '20px', color: '#00e8ff' }),
            zone: this.add.text(20, 20, 'NODE: FLLC-LITE-OPS (GALAXY_DECK)', { fontFamily: 'VT323', fontSize: '24px', color: '#00e8ff', fontWeight: 'bold' }),
            objective: this.add.text(20, 50, `TASK: ${this.objective}`, { fontFamily: 'VT323', fontSize: '24px', color: '#59ff95' })
        };

        // Command Log Terminal
        this.add.rectangle(w / 2, h - 85, w - 40, 100, 0x01060b, 0.8)
            .setStrokeStyle(2, 0x00e8ff, 0.3);
        
        this.logText = this.add.text(40, h - 120, '', {
            fontFamily: 'VT323',
            fontSize: '18px',
            color: '#66ffaa',
            lineSpacing: 2
        });

        this.help = this.add.text(40, h - 25, '>> MOVE: CLICK | INTERACT: [E]', {
            fontFamily: 'VT323',
            fontSize: '18px',
            color: '#00e8ff',
            alpha: 0.6
        });
    }

    drawDeck(w, h) {
        const g = this.add.graphics();
        g.fillStyle(0x02050b, 1);
        g.fillRect(0, 0, w, h);

        // Cyber Grid 
        g.lineStyle(1, 0x00e8ff, 0.1);
        for (let x = 0; x <= w; x += this.gridSize) {
            g.beginPath().moveTo(x, 0).lineTo(x, h).strokePath();
        }
        for (let y = 0; y <= h; y += this.gridSize) {
            g.beginPath().moveTo(0, y).lineTo(w, y).strokePath();
        }

        // CRT Scanline Overlay
        const overlay = this.add.graphics();
        overlay.lineStyle(2, 0x000000, 0.1);
        for (let y = 0; y < h; y += 4) {
            overlay.beginPath().moveTo(0, y).lineTo(w, y).strokePath();
        }
        overlay.setDepth(100);
        overlay.setScrollFactor(0);
    }

    pushLog(channel, message) {
        const stamp = new Date().toLocaleTimeString('en-GB');
        this.logs.push(`[${stamp}] <${channel}> ${message}`);
        if (this.logs.length > 3) this.logs.shift();
        this.logText.setText(this.logs.join('\n'));
    }

    nearestAsset() {
        let closest = null;
        this.assets.forEach(asset => {
            const dist = Phaser.Math.Distance.Between(this.operator.x, this.operator.y, asset.sprite.x, asset.sprite.y);
            if (!closest || dist < closest.distance) closest = { asset, distance: dist };
        });
        return closest;
    }

    interact() {
        const nearest = this.nearestAsset();
        if (!nearest || nearest.distance > 60) {
            this.pushLog('ERR', 'Node adjacency required.');
            this.cameras.main.shake(100, 0.005);
            return;
        }

        if (nearest.asset.type === 'terminal' && !nearest.asset.complete) {
            nearest.asset.complete = true;
            nearest.asset.sprite.setTint(0x00ff88);
            this.objective = 'Extract the Intel Reservoir.';
            this.hud.objective.setText(`TASK: ${this.objective}`);
            this.pushLog('SOC', 'Interface authenticated. Sector decrypted.');
            this.cameras.main.flash(400, 0, 255, 136);
            return;
        }

        if (nearest.asset.type === 'cache' && !nearest.asset.complete) {
            nearest.asset.complete = true;
            nearest.asset.sprite.setTint(0xffffff);
            this.objective = 'All nodes secured. Mission complete.';
            this.hud.objective.setText(`TASK: ${this.objective}`);
            this.pushLog('INT', 'OSINT packet extracted successfully.');
            this.pushLog('SUCCESS', 'FLLC Sector secured.');
            this.cameras.main.shake(200, 0.01);
            return;
        }
    }

    update(_, deltaMs) {
        const delta = deltaMs / 1000;
        const speed = 280;

        if (this.cursors.left.isDown) this.target.x -= speed * delta;
        if (this.cursors.right.isDown) this.target.x += speed * delta;
        if (this.cursors.up.isDown) this.target.y -= speed * delta;
        if (this.cursors.down.isDown) this.target.y += speed * delta;

        this.target.x = Phaser.Math.Clamp(this.target.x, 24, this.scale.width - 24);
        this.target.y = Phaser.Math.Clamp(this.target.y, 24, this.scale.height - 180);

        const dist = Phaser.Math.Distance.Between(this.operator.x, this.operator.y, this.target.x, this.target.y);
        if (dist > 4) {
            const angle = Phaser.Math.Angle.Between(this.operator.x, this.operator.y, this.target.x, this.target.y);
            this.operator.x += Math.cos(angle) * speed * delta;
            this.operator.y += Math.sin(angle) * speed * delta;
        }

        this.indicator.setPosition(this.target.x, this.target.y).setVisible(dist > 4);

        if (Phaser.Input.Keyboard.JustDown(this.interactKey)) this.interact();

        const nearest = this.nearestAsset();
        if (nearest && nearest.distance < 60) {
            this.help.setText(`>> DETECTED: [${nearest.asset.title}] | PRESS E TO LINK`);
            this.help.setColor('#ffd166').setAlpha(1);
        } else {
            this.help.setText('>> MOVE: CLICK | INTERACT: [E]');
            this.help.setColor('#00e8ff').setAlpha(0.6);
        }

        this.hud.fps.setText(`FPS: ${Math.round(this.game.loop.actualFps)}`);
    }
}

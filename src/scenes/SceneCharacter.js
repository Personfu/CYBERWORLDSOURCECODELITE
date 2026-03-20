export class SceneCharacter extends Phaser.Scene {
    constructor() {
        super('SceneCharacter');
    }

    create() {
        const w = this.scale.width;
        const h = this.scale.height;

        this.add.rectangle(w/2, h/2, w, h, 0x050a14);
        
        // Character Selection Title
        this.add.text(w/2, 60, 'SELECT_OPERATIVE_CLASS // SESSION_0x2026', {
            fontFamily: 'VT323', fontSize: '48px', color: '#00e8ff'
        }).setOrigin(0.5);

        const roles = [
            { id: 'analyst', title: 'OSINT ANALYST', color: 0x00ff88, tint: '#00ff88', desc: 'Expert in signal gathering\n+20% Intel Speed' },
            { id: 'infiltrator', title: 'NETWORK INFILTRATOR', color: 0xff2cff, tint: '#ff2cff', desc: 'Expert in bypass protocols\n+30% Node Hack Speed' },
            { id: 'responder', title: 'SOC RESPONDER', color: 0x00e8ff, tint: '#00e8ff', desc: 'Expert in defensive hardening\n+50% System Shield' }
        ];

        roles.forEach((role, i) => {
            const x = w/4 * (i + 1);
            const y = h/2;

            // Card BG
            const card = this.add.rectangle(x, y, 240, 360, 0x112136, 0.5)
                .setStrokeStyle(3, role.color, 0.4)
                .setInteractive({ cursor: 'pointer' });
            
            // Sprite preview
            const preview = this.add.circle(x, y - 60, 40, role.color).setStrokeStyle(2, 0xffffff, 0.8);
            this.add.circle(x, y - 60, 35, 0x000, 0.5);
            
            // Title
            this.add.text(x, y + 40, role.title, {
                fontFamily: 'VT323', fontSize: '32px', color: '#fff', fontWeight: 'bold'
            }).setOrigin(0.5);

            // Desc
            this.add.text(x, y + 100, role.desc, {
                fontFamily: 'VT323', fontSize: '20px', color: role.tint, align: 'center', alpha: 0.8
            }).setOrigin(0.5);

            card.on('pointerover', () => {
                card.setStrokeStyle(4, role.color, 1);
                card.fillAlpha = 0.8;
                this.tweens.add({ targets: preview, scale: 1.2, duration: 200 });
            });

            card.on('pointerout', () => {
                card.setStrokeStyle(3, role.color, 0.4);
                card.fillAlpha = 0.5;
                this.tweens.add({ targets: preview, scale: 1, duration: 200 });
            });

            card.on('pointerdown', () => {
                this.cameras.main.fadeOut(300, 0, 0, 0);
                this.time.delayedCall(400, () => {
                    this.scene.start('SceneOperationsDeck', { role });
                });
            });
        });

        this.add.text(w/2, h - 30, 'SECURE COMMAND OVERLAY // FURIOS-INT V2.5.3', {
            fontFamily: 'VT323', fontSize: '18px', color: '#ffffff', alpha: 0.3
        }).setOrigin(0.5);
    }
}

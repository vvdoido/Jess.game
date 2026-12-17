




function resolveGameInstance(...candidates) {
  for (const c of candidates) {
    if (c && typeof c === 'object' && typeof c.triggerScreenShake === 'function') {
      return c;
    }
  }
  return window.game || window.gameEngine || null;
}

function computeBossEffectiveDamage(amount, threshold, highRate, lowRate, game) {
  const p = game && game.players && game.players[0];
  const wasCrit = Boolean(game && game._lastHitCrit);
  if (game) game._lastHitCrit = false;
  const perkMult = (p ? ((p.perkDmgMult || 1) * (p.perkBossDmgMult || 1)) : 1) * (wasCrit ? 1.8 : 1);
  const unboosted = perkMult > 1 ? (amount / perkMult) : amount;
  const rate = unboosted >= threshold ? highRate : lowRate;
  const rushMult = (game && game.isBossRush) ? 1.5 : 1;
  return Math.round(amount * rate * rushMult);
}

function awardCombatPoints(game, basePoints, x, y, label = null, color = '#ffcc00', size = 13) {
  if (!game) return basePoints;
  const total = typeof game.awardScore === 'function'
    ? game.awardScore(basePoints)
    : (() => {
        if (game.players && game.players[0]) game.players[0].score += basePoints;
        return basePoints;
      })();
  if (x !== undefined && y !== undefined) {
    game.addFloatingText(x, y, label ? `${label} +${total}` : `+${total}`, color, size);
  }
  return total;
}

class Player {
  constructor(x, y, characterId = 'claudio', playerIndex = 0) {
    this.x = x;
    this.y = y;
    this.width = 30;
    this.height = 46;
    this.vx = 0;
    this.vy = 0;
    this.jumpForce = -10.5;
    this.gravity = 0.48;
    this.onGround = false;
    this.facing = 1;
    this.isCrouching = false;
    this.aimX = 1;
    this.aimY = 0;


    this.characterId = characterId;
    this.playerIndex = playerIndex;
    this.hasWarPaint = (this.characterId === 'claudio');
    this.petCooldown = 0;
    this.orbitalCooldown = 0;

    this.speed = 4.2;
    this.fireRateMultiplier = 1.0;
    this.damageResistance = 1.0;
    this.meleeDamage = 75;
    this.meleeRange = 40;
    this.pickupMultiplier = 1.0;
    this.slugBonus = false;

    
    this.hp = 100;
    this.maxHp = 100;
    this.lives = 3;
    this.score = 0;
    this.grenades = 10;
    

    this.weapon = 'PISTOL';
    this.ammo = Infinity;
    this.shootCooldown = 0;
    this.shootRecoil = false;
    this.shootRecoilTimer = 0;
    this.shootFlashTimer = 0;
    this.meleeTimer = 0;
    this.meleeComboStep = 0;
    this.meleeAttackTime = 0;
    this.isAttacking = false;
    this.isSpinning = false;
    this.spinAngle = 0;
    this.attackDirection = 'vertical';
    this.isExecuting = false;
    this.executionPhase = 0;
    this.executionDirection = 1;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.dashDir = 1;
    this.dashAfterimages = [];
    this.perfectDodgeTriggered = false;

    // Modificadores de Cartas Roguelite (acumulados na partida)
    this.perkDmgMult = 1.0;
    this.perkBossDmgMult = 1.0;
    this.perkCooldownMult = 1.0;
    this.perkSpeedMult = 1.0;
    this.perkCritChance = 0;
    this.perkShieldEnabled = false;
    this.perkShieldReady = false;
    this.perkShieldTimer = 0;
    this.perkVampEnabled = false;
    this.activePerks = [];


    this.skin = (typeof progression !== 'undefined' && progression.getSelectedSkin)
      ? progression.getSelectedSkin(this.characterId)
      : 'default';

    if (this.characterId === 'claudio') {

      this.speed = 5.6;
      this.grenades = this.skin === 'classic' ? 15 : 12;
      this.meleeDamage = 330;
      this.meleeRange = 142;
      this.hasWarPaint = true;
      this.weapon = this.skin === 'classic' ? 'AXE' : 'SWORD';
      this.ammo = Infinity;
      this.swordStacks = 0;
      this.swordStackTimer = 0;
      this.swordComboStep = 0;
      this.cloneCooldown = 0;
      this.damageResistance = 0.78;
      this.maxHp = 125;
      this.hp = 125;
    } else if (this.characterId === 'jessica') {

      this.speed = 5.3;
      this.grenades = this.skin === 'classic' ? 14 : 12;
      this.meleeDamage = 95;
      this.meleeRange = 45;
      this.weapon = this.skin === 'classic' ? 'BOW' : 'SNIPER';
      this.ammo = Infinity;
      this.pickupMultiplier = 1.35;
      this.bowCombo = 0;
      this.headshotCount = 0;
      this.studentCooldown = 0;
      this.damageResistance = 0.82;
      this.maxHp = 120;
      this.hp = 120;
    }


    this.isInvulnerable = false;
    this.invulnerableTimer = 0;
    this.inSlug = false;
    this.slugRef = null;
    this.isDead = false;
    this.respawnTimer = 0;
  }

  update(dt, input, game) {
    if (this.isDead) {
      if (this.lives > 0) {
        this.respawnTimer -= dt;
        if (this.respawnTimer <= 0) {
          this.respawn(game);
        }
      }
      return;
    }



    const abyssLevel = game.canvas.height + 120;
    if (this.y > abyssLevel && !this.isDead) {
      audio.playPitFall();
      game.addFloatingText(this.x, game.canvas.height - 60, 'CAIU NO ABISMO!', '#ff2222', 13);
      this.die(game);
      return;
    }


    if (this.inSlug) {
      if (!this.slugRef || this.slugRef.destroyed) {
        this.inSlug = false;
        this.slugRef = null;
      } else {
        this.x = this.slugRef.x + 20;
        this.y = this.slugRef.y - 10;
        return;
      }
    }


    if (this.shootCooldown > 0) this.shootCooldown -= dt;
    if (this.shootRecoilTimer > 0) {
      this.shootRecoilTimer -= dt;
      if (this.shootRecoilTimer <= 0) this.shootRecoil = false;
    }
    if (this.shootFlashTimer > 0) this.shootFlashTimer -= dt;
    if (this.meleeTimer > 0) this.meleeTimer -= dt;
    if (this.studentCooldown > 0) this.studentCooldown = Math.max(0, this.studentCooldown - dt);
    if (this.petCooldown > 0) this.petCooldown = Math.max(0, this.petCooldown - dt);
    if (this.orbitalCooldown > 0) this.orbitalCooldown = Math.max(0, this.orbitalCooldown - dt);
    if (this.cloneCooldown > 0) this.cloneCooldown = Math.max(0, this.cloneCooldown - dt);
    if (this.swordStackTimer > 0) {
      this.swordStackTimer -= dt;
      if (this.swordStackTimer <= 0) {
        this.swordStacks = 0;
      }
    }
    if (this.meleeAttackTime > 0) {
      this.meleeAttackTime -= dt;
      if (this.meleeAttackTime <= 0) {
        this.isAttacking = false;
      }
    }


    if (this.isSpinning) {
      this.spinAngle += dt * 18;
      this.spinTickTimer = (this.spinTickTimer || 0) - dt;
      if (this.spinTickTimer <= 0) {
        this.spinTickTimer = 0.09;
        const spinDamage = (this.meleeDamage || 180) * 1.5;
        const spinRange = 128;
        const pcx = this.x + this.width / 2;
        const pcy = this.y + this.height / 2;

        game.enemies.forEach(e => {
          const dist = Math.hypot((e.x + e.width / 2) - pcx, (e.y + e.height / 2) - pcy);
          if (dist < spinRange) {
            if (e.takeDamage) {
              const tickDmg = (typeof arcadeModes !== 'undefined' && arcadeModes.applyDamagePerks)
                ? arcadeModes.applyDamagePerks(game, spinDamage / 4, false).damage
                : (spinDamage / 4) * (game && game.isBossRush ? 1.5 : 1);
              e.takeDamage(tickDmg, Math.atan2(e.y - this.y, e.x - this.x), game);
            }
            if (e.vx !== undefined) {
              const angle = Math.atan2(e.y - this.y, e.x - this.x);
              e.vx = Math.cos(angle) * 12;
              e.vy = Math.sin(angle) * 12 - 4;
            }
          }
        });

        if (game.boss && !game.boss.isDead) {
          const bDist = Math.hypot((game.boss.x + game.boss.width / 2) - pcx, (game.boss.y + game.boss.height / 2) - pcy);
          if (bDist < spinRange + 100) {
            const bossTickDmg = (typeof arcadeModes !== 'undefined' && arcadeModes.applyDamagePerks)
              ? arcadeModes.applyDamagePerks(game, spinDamage / 4, true).damage
              : (spinDamage / 4) * (game && game.isBossRush ? 1.5 : 1);
            game.boss.takeDamage(bossTickDmg, game);
          }
        }

        for (let a = 0; a < Math.PI * 2; a += Math.PI / 3) {
          const radius = 48 + Math.sin(this.spinAngle * 3) * 8;
          game.particles.push({
            type: 'spark',
            x: pcx + Math.cos(a + this.spinAngle) * radius,
            y: pcy + Math.sin(a + this.spinAngle) * radius,
            vx: Math.cos(a + this.spinAngle) * 10,
            vy: Math.sin(a + this.spinAngle) * 10,
            life: 0.32,
            maxLife: 0.32
          });
        }
      }
      if (this.spinAngle >= Math.PI * 2) {
        this.isSpinning = false;
        this.spinAngle = 0;
      }
    }

    if (this.isInvulnerable) {
      this.invulnerableTimer -= dt;
      if (this.invulnerableTimer <= 0) this.isInvulnerable = false;
    }




    let moveLeft, moveRight, lookUp, lookDown, jumpPressed, shootPressed, bombPressed, enterPressed, executionPressed;
    
    if (this.playerIndex === 0) {

      moveLeft = input.isDown('left');
      moveRight = input.isDown('right');
      lookUp = input.isDown('up');
      lookDown = input.isDown('down');
      jumpPressed = input.isPressed('jump');
      shootPressed = input.isDown('shoot');
      bombPressed = input.isPressed('bomb');
      enterPressed = input.isPressed('enter');
      executionPressed = input.isPressed('execution');
      var companionPressed = input.isPressed('companion');
      var dashPressed = input.isPressed('dash');
    } else {

      moveLeft = input.isDown('p2_left');
      moveRight = input.isDown('p2_right');
      lookUp = input.isDown('p2_up');
      lookDown = input.isDown('p2_down');
      jumpPressed = input.isPressed('p2_jump');
      shootPressed = input.isDown('p2_shoot');
      bombPressed = input.isPressed('p2_bomb');
      enterPressed = input.isPressed('p2_enter');
      executionPressed = input.isPressed('p2_execution');
      var companionPressed = input.isPressed('p2_companion');
      var dashPressed = input.isPressed('p2_dash');
    }

    // Regeneração do Escudo Cyber (carta roguelite)
    if (this.perkShieldEnabled && !this.perkShieldReady) {
      this.perkShieldTimer -= dt;
      if (this.perkShieldTimer <= 0) {
        this.perkShieldReady = true;
        game.addFloatingText(this.x + this.width / 2, this.y - 24, '🛡️ ESCUDO RECARREGADO!', '#38bdf8', 11);
      }
    }

    // Dash com Invencibilidade (i-frames) + Esquiva Perfeita
    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    if (this.dashAfterimages && this.dashAfterimages.length > 0) {
      for (let i = this.dashAfterimages.length - 1; i >= 0; i--) {
        this.dashAfterimages[i].life -= dt;
        if (this.dashAfterimages[i].life <= 0) this.dashAfterimages.splice(i, 1);
      }
    }
    if (dashPressed && !this.inSlug && !this.isExecuting && this.dashCooldown <= 0 && this.dashTimer <= 0) {
      this.dashDir = (moveLeft && !moveRight) ? -1 : ((moveRight && !moveLeft) ? 1 : (this.facing || 1));
      this.facing = this.dashDir;
      this.dashTimer = 0.22;
      this.dashCooldown = 1.15 * (this.perkCooldownMult || 1);
      this.isInvulnerable = true;
      this.invulnerableTimer = Math.max(this.invulnerableTimer, 0.28);
      this.perfectDodgeTriggered = false;
      this.vy = Math.min(this.vy, 0);
      if (audio.playDash) audio.playDash();
      game.spawnDust(this.x + this.width / 2, this.y + this.height);
    }

    if (this.dashTimer > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - dt);
      this.dashAfterimages.push({ x: this.x, y: this.y, facing: this.facing, life: 0.18, maxLife: 0.18 });
      if (this.dashAfterimages.length > 6) this.dashAfterimages.shift();

      // Checa ESQUIVA PERFEITA (passou raspando por projétil ou ataque inimigo/boss!)
      if (!this.perfectDodgeTriggered) {
        const pcx = this.x + this.width / 2;
        const pcy = this.y + this.height / 2;
        let nearThreat = false;
        for (let i = 0; i < (game.projectiles || []).length; i++) {
          const pr = game.projectiles[i];
          if (pr && !pr.isPlayer && Math.hypot(pr.x - pcx, pr.y - pcy) < 52) {
            nearThreat = true;
            break;
          }
        }
        if (!nearThreat && game.boss && !game.boss.isDead) {
          const bcx = game.boss.x + (game.boss.width || 100) / 2;
          const bcy = game.boss.y + (game.boss.height || 100) / 2;
          if (Math.hypot(bcx - pcx, bcy - pcy) < Math.max(82, (game.boss.width || 100) * 0.65)) {
            nearThreat = true;
          }
        }
        if (!nearThreat) {
          for (let i = 0; i < (game.enemies || []).length; i++) {
            const en = game.enemies[i];
            if (en && en.hp > 0 && Math.hypot((en.x + en.width / 2) - pcx, (en.y + en.height / 2) - pcy) < 48) {
              nearThreat = true;
              break;
            }
          }
        }
        if (nearThreat) {
          this.perfectDodgeTriggered = true;
          this.cloneCooldown = Math.max(0, (this.cloneCooldown || 0) - 2.0);
          this.petCooldown = Math.max(0, (this.petCooldown || 0) - 2.0);
          this.studentCooldown = Math.max(0, (this.studentCooldown || 0) - 2.0);
          this.orbitalCooldown = Math.max(0, (this.orbitalCooldown || 0) - 2.0);
          this.dashCooldown = Math.max(0.25, this.dashCooldown - 0.5);
          if (game.triggerHitStop) game.triggerHitStop(0.05);
          if (game.registerComboHit) game.registerComboHit();
          if (game.awardScore) game.awardScore(500);
          if (audio.playPerfectDodge) audio.playPerfectDodge();
          if (audio.vibrate) audio.vibrate([20, 15, 35]);
          game.addFloatingText(pcx, this.y - 34, '⚡ ESQUIVA PERFEITA! -2s CD ⚡', '#fde047', 14);
          for (let k = 0; k < 12; k++) {
            const a = (k / 12) * Math.PI * 2;
            game.particles.push({
              type: 'spark', x: pcx, y: pcy,
              vx: Math.cos(a) * 6, vy: Math.sin(a) * 6,
              life: 0.32, maxLife: 0.32
            });
          }
        }
      }
    }



    this.coyoteTimer = this.onGround ? 0.1 : Math.max(0, this.coyoteTimer - dt);
    if (jumpPressed) this.jumpBufferTimer = 0.12;
    else this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);


    this.isCrouching = lookDown && this.onGround && this.dashTimer <= 0;


    const effSpeed = this.speed * (this.perkSpeedMult || 1);
    if (this.dashTimer > 0) {
      this.vx = this.dashDir * 15.5;
      this.vy = 0;
    } else if (this.isExecuting) {


      this.vx = this.executionDirection * 8.5;
      this.facing = this.executionDirection;
    } else if (!this.isCrouching) {
      if (moveLeft && !moveRight) {
        this.vx = -effSpeed;
        this.facing = -1;
      } else if (moveRight && !moveLeft) {
        this.vx = effSpeed;
        this.facing = 1;
      } else {
        this.vx = 0;
      }
    } else {
      this.vx = 0;
    }


    this.aimX = (moveLeft && !moveRight) ? -1 : ((moveRight && !moveLeft) ? 1 : this.facing);
    this.aimY = lookUp ? -1 : (lookDown ? 1 : 0);


    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0 && !this.isExecuting) {
      this.vy = this.jumpForce;
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      audio.playJump();
      game.spawnDust(this.x + this.width / 2, this.y + this.height);
    }


    this.vy += this.gravity;
    if (this.vy > 14) this.vy = 14;


    this.x += this.vx;
    const maxMapW = game.isBossRush
      ? ((game.canvas && game.canvas.width) ? game.canvas.width : 960)
      : ((game.map && game.map.width) ? game.map.width : 7200);
    if (this.x < 8) {
      this.x = 8;
      if (this.vx < 0) this.vx = 0;
    } else if (this.x > maxMapW - this.width - 8) {
      this.x = maxMapW - this.width - 8;
      if (this.vx > 0) this.vx = 0;
    }
    game.resolveHorizontalCollision(this);

    this.y += this.vy;
    this.onGround = false;
    game.resolveVerticalCollision(this);


    if (this.isExecuting) {
      if (Math.random() < 0.35) {
        game.spawnSpark(this.x + this.width / 2, this.y + this.height / 2);
      }
      if (this.onGround && this.vy >= 0) {
        this.finishExecutionImpact(game);
      }
    }


    if (shootPressed) {

      if (this.weapon === 'SWORD') {
        this.attackDirection = lookDown ? 'vertical' : 'horizontal';
        this.trySwordAttack(game);
      } else if (this.weapon === 'AXE') {
        this.attackDirection = lookDown ? 'vertical' : 'horizontal';
        this.tryAxeMeleeAttack(game);
      } else {
        this.tryShoot(game);
      }
    }


    if (bombPressed) {
      if ((this.weapon === 'AXE' || this.weapon === 'SWORD') && this.grenades > 0) {

        this.tryAxeSpinAttack(game);
      } else if (this.characterId === 'jessica') {
        this.trySummonStudents(game);
      } else if (this.grenades > 0) {
        this.throwGrenade(game);
      }
    }


    if (enterPressed) {
      this.tryEnterSlug(game);
    }


    if (companionPressed && !this.inSlug) {
      if (this.characterId === 'claudio') {
        this.trySummonPets(game);
      } else if (this.characterId === 'jessica') {
        this.tryJessicaOrbitalStrike(game);
      }
    }

    if (executionPressed) {
      if (!this.inSlug) {
        if (this.weapon === 'AXE') {
          this.tryAxeExecutionJump(game);
        } else if (this.characterId === 'claudio' || this.weapon === 'SWORD') {
          this.tryWindTwinSpirit(game);
        } else if (this.weapon === 'BOW') {
          this.tryBowSpecialRain(game);
        } else if (this.characterId === 'jessica' || this.weapon === 'SNIPER') {
          this.trySniperUltimate(game);
        }
      }
    }
  }


  trySwordAttack(game) {
    if (this.meleeTimer > 0) return false;

    this.meleeTimer = 0.18;
    this.isAttacking = true;
    this.meleeAttackTime = 0.21;
    this.swordComboStep = ((this.swordComboStep || 0) + 1) % 2;

    const dashDistance = 8;
    this.x += this.facing * dashDistance;
    const maxW = game.isBossRush
      ? ((game.canvas && game.canvas.width) ? game.canvas.width : 960)
      : ((game.map && game.map.width) ? game.map.width : 7200);
    this.x = Math.max(8, Math.min(maxW - this.width - 8, this.x));
    game.resolveHorizontalCollision(this);
    audio.playSwordSlash(this.swordComboStep);

    const activeClone = game.windClones && game.windClones.find(c => !c.isDead && c.ownerIndex === this.playerIndex);
    if (activeClone) {
      activeClone.mirrorSlash(game, this.swordComboStep);
    }

    const attackRange = this.meleeRange || 136;
    const pcx = this.x + this.width / 2;
    const pcy = this.y + this.height / 2;
    const hitTargets = [];

    if (game.projectiles && game.projectiles.length > 0) {
      let deflected = 0;
      for (let pi = game.projectiles.length - 1; pi >= 0; pi--) {
        const pr = game.projectiles[pi];
        if (!pr || pr.isPlayer) continue;
        const dxp = pr.x - pcx;
        const dyp = pr.y - pcy;
        if (Math.hypot(dxp, dyp) < attackRange * 0.92 && (dxp * this.facing > -16) && Math.abs(dyp) < 76) {
          if (pr.type !== 'erasure_beam') {
            game.spawnSpark(pr.x, pr.y);
            game.projectiles.splice(pi, 1);
            deflected++;
          }
        }
      }
      if (deflected > 0) {
        game.addFloatingText(pcx + this.facing * 35, pcy - 32, '⚔️ CORTE DE VENTO!', '#7dd3fc', 10);
      }
    }

    game.enemies.forEach(e => {
      const ecx = e.x + e.width / 2;
      const ecy = e.y + e.height / 2;
      const dx = ecx - pcx;
      const dist = Math.hypot(dx, ecy - pcy);
      if (dist < attackRange && (dx * this.facing > -24) && Math.abs(ecy - pcy) < 84) {
        hitTargets.push(e);
      }
    });

    if (game.boss && !game.boss.isDead) {
      const bcx = game.boss.x + game.boss.width / 2;
      const bcy = game.boss.y + game.boss.height / 2;
      const dx = bcx - pcx;
      const dist = Math.hypot(dx, bcy - pcy);
      const bossPad = Math.max(36, (game.boss.width || 60) * 0.55);
      if (dist < attackRange + bossPad && (dx * this.facing > -42)) {
        hitTargets.push(game.boss);
      }
    }

    if (game.map && game.map.destructibles) {
      game.map.destructibles.forEach(obj => {
        if (obj.destroyed) return;
        const ocx = obj.x + obj.width / 2;
        const ocy = obj.y + obj.height / 2;
        if (Math.hypot(ocx - pcx, ocy - pcy) < attackRange && ((ocx - pcx) * this.facing > -15)) {
          obj.hp -= 40;
          game.spawnSpark(ocx, ocy);
          if (obj.hp <= 0) {
            obj.destroyed = true;
            game.spawnExplosion(ocx, ocy, obj.type === 'barrel' ? 55 : 25);
            audio.playExplosion(obj.type === 'barrel');
            if (obj.type !== 'barrel') game.pickups.push(new Pickup(obj.x, obj.y, 'BOMB'));
          }
        }
      });
    }

    if (hitTargets.length > 0) {
      this.swordStacks = (this.swordStacks || 0) + 1;
      this.swordStackTimer = 6.0;
      const dmg = this.meleeDamage || 330;

      hitTargets.forEach(t => {
        if (t.takeDamage) {
          let finalDmg = dmg;
          if (typeof arcadeModes !== 'undefined' && arcadeModes.applyDamagePerks) {
            const perkRes = arcadeModes.applyDamagePerks(game, dmg, Boolean(t.isBoss));
            finalDmg = perkRes.damage;
            if (perkRes.isCrit) {
              game.addFloatingText(t.x + (t.width || 40) / 2, t.y - 20, `💥 CRIT ${finalDmg}!`, '#fde047', 12);
            }
          } else if (game && game.isBossRush) {
            finalDmg = Math.round(dmg * 1.5);
          }
          if (t.isBoss) {
            t.takeDamage(finalDmg, game);
          } else {
            t.takeDamage(finalDmg, Math.atan2(0, this.facing), game);
          }
        }
        if (t.vx !== undefined && !t.isBoss) {
          t.vx = this.facing * 8;
          t.vy = -3;
        }
        for (let i = 0; i < 6; i++) {
          game.particles.push({
            type: 'spark',
            x: t.x + t.width / 2,
            y: t.y + t.height / 2,
            vx: this.facing * (4 + Math.random() * 6),
            vy: (Math.random() - 0.5) * 6,
            life: 0.3,
            maxLife: 0.3
          });
        }
      });

      game.triggerScreenShake(5, 0.12);

      if (this.swordStacks >= 3) {
        this.swordStacks = 0;
        this.swordStackTimer = 0;
        const tProj = new Projectile(
          pcx + this.facing * 24,
          pcy - 6,
          this.facing * 13.5,
          0,
          'tornado',
          360,
          true,
          38,
          1.6
        );
        tProj.hitSet = new Set();
        game.projectiles.push(tProj);
        if (activeClone) {
          activeClone.mirrorTornado(game);
        }
        audio.playTornado();
        game.triggerScreenShake(11, 0.3);
        game.addFloatingText(this.x, this.y - 36, activeClone ? '🌪️ DUPLO FURACÃO GÊMEO! 🌪️' : '🌪️ HASAGI! FURACÃO! 🌪️', '#38bdf8', 15);
      } else {
        const stackBadge = this.swordStacks === 2 ? '⚡ AÇO 2/3 (PRÓXIMO: FURACÃO!)' : `⚔️ ESPADADA ${this.swordStacks}/3`;
        game.addFloatingText(this.x, this.y - 26, stackBadge, this.swordStacks === 2 ? '#38bdf8' : '#e0f2fe', 12);
      }
      return true;
    }

    for (let i = 0; i < 4; i++) {
      game.particles.push({
        type: 'spark',
        x: pcx + this.facing * 30,
        y: pcy + (Math.random() - 0.5) * 18,
        vx: this.facing * (4 + Math.random() * 4),
        vy: (Math.random() - 0.5) * 4,
        life: 0.18,
        maxLife: 0.18
      });
    }
    return false;
  }

  tryAxeMeleeAttack(game) {
    if (this.meleeTimer > 0) return;


    this.isAttacking = true;
    this.meleeAttackTime = 0.4;
    
    const attackRange = this.meleeRange || 70;
    const hitEnemies = [];
    const dashDistance = 12;
    this.x += this.facing * dashDistance;
    const maxAxeW = game.isBossRush
      ? ((game.canvas && game.canvas.width) ? game.canvas.width : 960)
      : ((game.map && game.map.width) ? game.map.width : 7200);
    this.x = Math.max(8, Math.min(maxAxeW - this.width - 8, this.x));
    game.resolveHorizontalCollision(this);


    game.enemies.forEach(e => {
      const dist = Math.hypot((e.x + e.width / 2) - (this.x + this.width / 2), (e.y + e.height / 2) - (this.y + this.height / 2));
      const angle = Math.atan2((e.y + e.height / 2) - (this.y + this.height / 2), (e.x + e.width / 2) - (this.x + this.width / 2));
      const facingAngle = this.facing === 1 ? 0 : Math.PI;
      let angleDiff = Math.abs(angle - facingAngle);
      if (angleDiff > Math.PI) angleDiff = Math.PI * 2 - angleDiff;
      
      if (dist < attackRange && angleDiff < Math.PI / 2 && Math.abs(e.y - this.y) < 60) {
        hitEnemies.push(e);
      }
    });

    if (game.boss && !game.boss.isDead) {
      const bDist = Math.hypot((game.boss.x + game.boss.width / 2) - (this.x + this.width / 2), (game.boss.y + game.boss.height / 2) - (this.y + this.height / 2));
      if (bDist < attackRange + 90) {
        hitEnemies.push(game.boss);
      }
    }

    if (hitEnemies.length > 0) {
      this.meleeTimer = 0.28;
      this.meleeComboStep = (this.meleeComboStep + 1) % 3;

      if (this.meleeComboStep === 0) {
        audio.playAxeSwing();
      } else if (this.meleeComboStep === 1) {
        audio.playAxeHit();
      } else {
        audio.playAxeSwing();
        game.scheduleGameTask(0.12, () => audio.playExplosion(false));
      }
      
      const shakeIntensity = 7 + this.meleeComboStep * 2;
      game.triggerScreenShake(shakeIntensity, 0.2);

      hitEnemies.forEach(enemy => {
        const baseDamage = this.meleeDamage || 180;
        const comboDamage = baseDamage * (1 + this.meleeComboStep * 0.35);
        
        if (enemy.takeDamage) {
          let finalDmg = comboDamage;
          if (typeof arcadeModes !== 'undefined' && arcadeModes.applyDamagePerks) {
            const perkRes = arcadeModes.applyDamagePerks(game, comboDamage, Boolean(enemy.isBoss));
            finalDmg = perkRes.damage;
            if (perkRes.isCrit) {
              game.addFloatingText(enemy.x + (enemy.width || 40) / 2, enemy.y - 20, `💥 CRIT ${finalDmg}!`, '#fde047', 12);
            }
          }
          if (enemy.isBoss) {
            enemy.takeDamage(finalDmg, game);
          } else {
            enemy.takeDamage(finalDmg, Math.atan2(0, this.facing), game);
          }
        }
        

        if (this.attackDirection === 'vertical') {

          game.spawnSpark(enemy.x + enemy.width / 2, enemy.y + enemy.height);
          
          for (let i = 0; i < 15; i++) {
            const angle = Math.PI / 2 + (Math.random() - 0.5) * Math.PI / 3;
            game.particles.push({
              type: 'blood',
              x: enemy.x + enemy.width / 2,
              y: enemy.y + enemy.height,
              vx: Math.cos(angle) * (3 + Math.random() * 8),
              vy: Math.sin(angle) * (-8 - Math.random() * 6),
              radius: 3 + Math.random() * 2,
              life: 0.7,
              maxLife: 0.7,
              color: this.meleeComboStep === 2 ? '#ff1a1a' : '#ffd700'
            });
          }

          if (enemy.vx !== undefined) {
            enemy.vx = this.facing * 10;
            enemy.vy = -8;
          }
        } else {

          game.spawnSpark(enemy.x + (this.facing === 1 ? enemy.width : 0), enemy.y + enemy.height / 2);
          
          for (let i = 0; i < 15; i++) {
            const angle = this.facing === 1 ? 0 : Math.PI;
            const spread = (Math.random() - 0.5) * Math.PI / 4;
            game.particles.push({
              type: 'blood',
              x: enemy.x + enemy.width / 2,
              y: enemy.y + enemy.height / 2,
              vx: Math.cos(angle + spread) * (8 + Math.random() * 6),
              vy: Math.sin(spread) * (4 + Math.random() * 4),
              radius: 3 + Math.random() * 2,
              life: 0.7,
              maxLife: 0.7,
              color: this.meleeComboStep === 2 ? '#ff3300' : '#ffd700'
            });
          }

          if (enemy.vx !== undefined) {
            enemy.vx = this.facing * 14;
            enemy.vy = -4;
          }
        }
      });


      const verticalTexts = ['⚡ SLAM!', '💥 ESMAGAR!', '🔥 EXECUÇÃO!'];
      const horizontalTexts = ['⚔️ CORTE!', '💫 CLEAVE!', '⚡ DEVASTAR!'];
      const comboColors = ['#ffcc00', '#ff6600', '#ff0000'];
      const texts = this.attackDirection === 'vertical' ? verticalTexts : horizontalTexts;
      
      game.addFloatingText(
        this.x, 
        this.y - 30, 
        texts[this.meleeComboStep] + ` ${Math.floor(this.meleeDamage * (1 + this.meleeComboStep * 0.35))}`, 
        comboColors[this.meleeComboStep], 
        14
      );


      const impactX = this.x + this.width / 2 + (this.attackDirection === 'horizontal' ? this.facing * 35 : 0);
      const impactY = this.attackDirection === 'vertical' ? this.y + this.height + 5 : this.y + this.height / 2;
      
      for (let i = 0; i < 20; i++) {
        const angle = this.attackDirection === 'vertical' ? 
          Math.PI / 2 + (Math.random() - 0.5) * Math.PI :
          (this.facing === 1 ? 0 : Math.PI) + (Math.random() - 0.5) * Math.PI / 2;
        
        game.particles.push({
          type: 'spark',
          x: impactX + (Math.random() - 0.5) * 20,
          y: impactY + (Math.random() - 0.5) * 20,
          vx: Math.cos(angle) * (5 + Math.random() * 8),
          vy: Math.sin(angle) * (5 + Math.random() * 8),
          life: 0.5,
          maxLife: 0.5
        });
      }

      for (let i = 0; i < 8; i++) {
        game.spawnSmoke(
          impactX + (Math.random() - 0.5) * 50, 
          impactY, 
          10
        );
      }

      return true;
    }


    if (this.meleeTimer <= 0) {
      this.meleeTimer = 0.25;
      audio.playAxeSwing();
      
      for (let i = 0; i < 5; i++) {
        game.particles.push({
          type: 'spark',
          x: this.x + this.width / 2 + this.facing * 25,
          y: this.y + (Math.random() - 0.5) * 20,
          vx: this.facing * (3 + Math.random() * 4),
          vy: (Math.random() - 0.5) * 6,
          life: 0.2,
          maxLife: 0.2
        });
      }
      
      game.addFloatingText(this.x, this.y - 10, '~whoosh~', '#888888', 8);
      return false;
    }

    return false;
  }


  tryAxeSpinAttack(game) {
    if (this.meleeTimer > 0 || this.isSpinning) return;


    this.grenades--;
    

    this.isSpinning = true;
    this.spinAngle = 0;
    this.meleeTimer = 0.6;
    

    audio.playAxeSwing();
    game.scheduleGameTask(0.15, () => audio.playAxeHit());
    game.scheduleGameTask(0.30, () => audio.playExplosion(true));
    

    game.triggerScreenShake(10, 0.6);
    

    const label = this.weapon === 'SWORD' ? '🌪️ TEMPESTADE DE LÂMINAS 360° 🌪️' : '⚔️ SPIN DEVASTADOR 360° ⚔️';
    const col = this.weapon === 'SWORD' ? '#38bdf8' : '#ff3300';
    game.addFloatingText(this.x, this.y - 35, label, col, 15);
    this.spinTickTimer = 0;

    const activeClone = game.windClones && game.windClones.find(c => !c.isDead && c.ownerIndex === this.playerIndex);
    if (activeClone) {
      activeClone.mirrorSpin(game);
    }
    return true;
  }

  tryWindTwinSpirit(game) {
    if (!game.windClones) game.windClones = [];
    const existing = game.windClones.find(c => !c.isDead && c.ownerIndex === this.playerIndex);

    if (existing) {
      existing.detonateSpiritSnap(game, true);
      return true;
    }

    if (this.cloneCooldown > 0) {
      game.addFloatingText(this.x, this.y - 24, `⏳ ESPÍRITO ${Math.ceil(this.cloneCooldown)}s`, '#94a3b8', 11);
      return false;
    }

    const maxCloneW = game.isBossRush
      ? ((game.canvas && game.canvas.width) ? game.canvas.width : 960)
      : ((game.map && game.map.width) ? game.map.width : 7200);
    const spawnX = Math.max(16, Math.min(maxCloneW - 46, this.x + this.facing * 64));
    const clone = new WindCloneAlly(spawnX, this.y - 6, this.playerIndex, this);
    game.windClones.push(clone);

    this.isInvulnerable = true;
    this.invulnerableTimer = Math.max(this.invulnerableTimer, 0.45);
    if (audio.playWindSpiritUnleash) audio.playWindSpiritUnleash();
    else audio.playTornado();
    game.triggerScreenShake(7, 0.2);
    game.addFloatingText(this.x, this.y - 36, '👻 ESPÍRITO GÊMEO! (R = TROCA MORTAL)', '#38bdf8', 14);

    clone.mirrorSlash(game, 0);
    return true;
  }


  tryAxeExecutionJump(game) {
    if (this.meleeTimer > 0 || this.isExecuting) return false;

    this.isExecuting = true;
    this.isAttacking = true;
    this.meleeAttackTime = 1.2;
    this.meleeTimer = 1.0;


    this.vy = -13.5;
    this.executionDirection = this.facing;
    this.vx = this.executionDirection * 8.5;
    this.onGround = false;

    audio.playAxeSwing();
    game.triggerScreenShake(8, 0.25);
    const execText = this.weapon === 'SWORD' ? '🌪️ ÚLTIMO SUSPIRO! 🌪️' : '⚡ DEGOLAR! ⚡';
    const execColor = this.weapon === 'SWORD' ? '#38bdf8' : '#ff0000';
    game.addFloatingText(this.x + this.width / 2, this.y - 25, execText, execColor, 16);

    for (let i = 0; i < 25; i++) {
      game.particles.push({
        type: 'spark',
        x: this.x + this.width / 2,
        y: this.y + this.height,
        vx: (Math.random() - 0.5) * 10,
        vy: -Math.random() * 12,
        life: 0.5,
        maxLife: 0.5
      });
    }
    return true;
  }

  finishExecutionImpact(game) {
    this.isExecuting = false;
    this.isAttacking = false;
    this.vx = 0;

    audio.playExplosion(true);
    audio.playAxeHit();
    game.triggerScreenShake(18, 0.45);

    const impactX = this.x + this.facing * 35;
    const impactY = this.y + this.height;


    game.spawnExplosion(impactX, impactY, 70);


    const cleaveRadius = 140;
    let hitCount = 0;

    game.enemies.forEach(e => {
      const dist = Math.hypot((e.x + e.width / 2) - impactX, (e.y + e.height / 2) - impactY);
      if (dist < cleaveRadius) {
        const damage = (typeof arcadeModes !== 'undefined' && arcadeModes.applyDamagePerks)
          ? arcadeModes.applyDamagePerks(game, 780, false).damage
          : (game && game.isBossRush ? Math.round(780 * 1.5) : 780);
        if (game.addExecutionSplit) game.addExecutionSplit(e, this.facing);
        e.takeDamage(damage, Math.atan2(0, this.facing), game);
        hitCount++;


        const ex = e.x + e.width / 2;
        const ey = e.y + e.height / 2;
        for (let i = 0; i < 35; i++) {
          const side = (i % 2 === 0) ? -1 : 1;
          game.particles.push({
            type: 'blood',
            x: ex,
            y: ey + (Math.random() - 0.5) * e.height,
            vx: side * (6 + Math.random() * 10),
            vy: -4 - Math.random() * 8,
            radius: 4 + Math.random() * 3,
            life: 0.8,
            maxLife: 0.8
          });
        }
      }
    });

    if (game.boss && !game.boss.isDead) {
      const bDist = Math.hypot((game.boss.x + game.boss.width / 2) - impactX, (game.boss.y + game.boss.height / 2) - impactY);
      if (bDist < cleaveRadius + 80) {
        let bossExecDmg = 640;
        if (typeof arcadeModes !== 'undefined' && arcadeModes.applyDamagePerks) {
          const prk = arcadeModes.applyDamagePerks(game, bossExecDmg, true);
          bossExecDmg = prk.damage;
          if (prk.isCrit) game.addFloatingText(impactX, impactY - 72, `💥 CRIT ${bossExecDmg}!`, '#fde047', 13);
        } else if (game && game.isBossRush) {
          bossExecDmg = Math.round(bossExecDmg * 1.5);
        }
        game.boss.takeDamage(bossExecDmg, game);
        hitCount++;
      }
    }

    if (hitCount > 0) {
      game.addFloatingText(impactX, impactY - 50, '💀 DIVIDIDO AO MEIO! 💀', '#ff0000', 18);
    }


    for (let i = 0; i < 35; i++) {
      const angle = (Math.random() * Math.PI) - Math.PI / 2;
      game.particles.push({
        type: 'spark',
        x: impactX,
        y: impactY,
        vx: Math.cos(angle) * (8 + Math.random() * 12),
        vy: Math.sin(angle) * (8 + Math.random() * 12),
        life: 0.6,
        maxLife: 0.6
      });
    }
  }

  trySniperUltimate(game) {
    if (this.shootCooldown > 0) return false;
    this.shootCooldown = 0.75;
    this.shootFlashTimer = 0.14;
    this.shootRecoil = true;
    setTimeout(() => { this.shootRecoil = false; }, 110);

    const sx = this.x + (this.facing === 1 ? this.width + 6 : -6);
    const sy = this.y + (this.isCrouching ? 26 : 16);
    const target = game.getClosestEnemy(sx, sy);
    let dx = this.facing;
    let dy = 0;
    if (target) {
      const tx = target.x + target.width / 2;
      const ty = target.y + target.height / 2;
      const dist = Math.hypot(tx - sx, ty - sy) || 1;
      dx = (tx - sx) / dist;
      dy = (ty - sy) / dist;
      this.facing = dx >= 0 ? 1 : -1;
    }

    const ult = new Projectile(sx, sy, dx * 34, dy * 34, 'sniper_headshot', 540, true, 10, 1.5);
    ult.pierceLeft = 4;
    ult.hitSet = new Set();
    ult.fromJessica = true;
    ult.bossKnockback = 42;
    game.projectiles.push(ult);

    audio.playSniperShot(true);
    game.triggerScreenShake(10, 0.25);
    game.addFloatingText(this.x, this.y - 30, '🎯 ÁS NA MANGA! (HEXTECH RAIL) 🎯', '#fbbf24', 14);
    return true;
  }

  trySummonStudents(game) {
    if (this.studentCooldown > 0) {
      game.addFloatingText(this.x, this.y - 22, `⏳ AGUARDE ${Math.ceil(this.studentCooldown)}s`, '#94a3b8', 11);
      return false;
    }
    this.studentCooldown = 6.0;
    if (!game.students) game.students = [];

    game.students = game.students.filter(st => st.ownerIndex !== this.playerIndex);

    const roles = ['book', 'pencil', 'letter'];
    roles.forEach((role, idx) => {
      const offsetX = -24 + idx * 24;
      const st = new StudentAlly(this.x + offsetX, this.y - 12, role, this.playerIndex, this);
      game.students.push(st);
      game.spawnSpark(st.x + st.width / 2, st.y + st.height / 2);
    });

    audio.playStudentSummon();
    game.triggerScreenShake(5, 0.15);
    game.addFloatingText(this.x, this.y - 34, '📚 TURMA DA JESSICA! (15s / 5 HITS) 📚', '#38bdf8', 13);
    return true;
  }

  trySummonPets(game) {
    if (this.petCooldown > 0) {
      game.addFloatingText(this.x, this.y - 22, `⏳ PETS EM ${Math.ceil(this.petCooldown)}s`, '#94a3b8', 11);
      return false;
    }
    this.petCooldown = 6.5;
    if (!game.students) game.students = [];
    game.students = game.students.filter(st => !(st.isPet && st.ownerIndex === this.playerIndex));

    const pets = ['persa', 'poodle', 'laranja'];
    pets.forEach((petType, idx) => {
      const offsetX = (idx - 1) * 34 - this.facing * 24;
      const pet = new PetAlly(this.x + offsetX, this.y - 10, petType, this.playerIndex, this);
      game.students.push(pet);
      game.spawnSpark(pet.x + pet.width / 2, pet.y + pet.height / 2);
      game.spawnDust(pet.x + pet.width / 2, pet.y + pet.height);
    });
    if (audio.playPetSummon) audio.playPetSummon();
    else audio.playStudentSummon();
    game.triggerScreenShake(6, 0.18);
    game.addFloatingText(this.x, this.y - 34, '🐾 ESQUADRÃO PET CONVOCADO! (16s) 🐾', '#fbbf24', 13);
    return true;
  }

  tryJessicaOrbitalStrike(game) {
    if (this.orbitalCooldown > 0) {
      game.addFloatingText(this.x, this.y - 22, `⏳ ORBITAL EM ${Math.ceil(this.orbitalCooldown)}s`, '#94a3b8', 11);
      return false;
    }
    this.orbitalCooldown = 8.5;
    if (!game.orbitalStrikes) game.orbitalStrikes = [];

    const camLeft = game.camera.x + 90;
    const camRight = game.camera.x + game.canvas.width - 90;
    const targets = [];

    if (game.boss && !game.boss.isDead) {
      const bx = game.boss.x + game.boss.width * 0.5;
      if (bx >= camLeft - 80 && bx <= camRight + 80) {
        targets.push(bx - 55, bx, bx + 55);
      }
    }
    for (let i = 0; i < game.enemies.length && targets.length < 5; i++) {
      const e = game.enemies[i];
      const ex = e.x + e.width * 0.5;
      if (ex >= camLeft && ex <= camRight) {
        targets.push(ex);
      }
    }
    while (targets.length < 5) {
      const idx = targets.length;
      const frac = (idx + 0.5) / 5;
      targets.push(camLeft + frac * (camRight - camLeft));
    }

    const beams = targets.slice(0, 5).sort((a, b) => (this.facing >= 0 ? a - b : b - a)).map((bx, idx) => ({
      x: Math.max(40, Math.min((game.map ? game.map.width - 40 : 7160), bx)),
      delay: 0.16 + idx * 0.10,
      activeTime: 0,
      duration: 0.36,
      hitApplied: false
    }));

    game.orbitalStrikes.push({
      ownerIndex: this.playerIndex,
      beams
    });

    if (audio.playOrbitalStrike) audio.playOrbitalStrike();
    else audio.playSniperShot(true);
    game.triggerScreenShake(10, 0.35);
    game.addFloatingText(this.x, this.y - 34, '🛰️ TEMPESTADE ORBITAL HEXTECH! 🛰️', '#00d9ff', 13);
    return true;
  }

  tryBowSpecialRain(game) {
    if (this.shootCooldown > 0) return false;
    this.shootCooldown = 0.8;
    this.shootFlashTimer = 0.35;
    this.aimY = -1;

    audio.playBowSpecial();
    game.triggerScreenShake(8, 0.3);
    game.addFloatingText(this.x, this.y - 25, '🏹 CHUVA DE FLECHAS! 🏹', '#00d9ff', 15);


    for (let i = 0; i < 8; i++) {
      game.scheduleGameTask(i * 0.055, () => {
        if (this.isDead || game.state !== 'PLAYING') return;
        const arrowX = this.x - 140 + i * 48;
        const arr = new Projectile(arrowX, -30, (Math.random() - 0.5) * 2, 17, 'arrow', 135, true, 8, 1.6);
        arr.fromJessica = true;
        game.projectiles.push(arr);
        audio.playBowShot();
      });
    }
    return true;
  }

  tryShoot(game) {
    if (this.shootCooldown > 0) return;


    let fireDelay = 0.18;
    switch (this.weapon) {
      case 'SNIPER': fireDelay = 0.24; break;
      case 'BOW': fireDelay = 0.14; break;
      case 'HMG': fireDelay = 0.08; break;
      case 'SHOTGUN': fireDelay = 0.45; break;
      case 'ROCKET': fireDelay = 0.35; break;
      case 'FLAME': fireDelay = 0.06; break;
      case 'LASER': fireDelay = 0.05; break;
      default: fireDelay = 0.16; break;
    }
    

    fireDelay /= this.fireRateMultiplier;

    this.shootCooldown = fireDelay;
    this.shootFlashTimer = 0.06;
    this.shootRecoil = true;
    this.shootRecoilTimer = 0.07;


    let spawnX = this.x + (this.facing === 1 ? this.width + 4 : -4);
    let spawnY = this.y + (this.isCrouching ? 28 : 18);

    let dirX = this.facing;
    let dirY = 0;

    if (this.aimY < 0) {
      dirY = -1;
      dirX = (this.aimX !== 0) ? this.aimX * 0.7 : 0;
      spawnX = this.x + this.width / 2;
      spawnY = this.y - 6;
    } else if (this.aimY > 0 && !this.onGround) {
      dirY = 1;
      dirX = 0;
      spawnX = this.x + this.width / 2;
      spawnY = this.y + this.height + 4;
    }

    const norm = Math.hypot(dirX, dirY) || 1;
    const ndx = dirX / norm;
    const ndy = dirY / norm;


    this.spawnWeaponProjectiles(game, spawnX, spawnY, ndx, ndy);


    if (this.weapon !== 'AXE' && this.weapon !== 'SWORD' && this.weapon !== 'BOW') {
      game.spawnCasing(this.x + this.width / 2, this.y + 16, -this.facing);
    }


    const isClassicBow = (this.weapon === 'BOW' && this.skin === 'classic');
    if (this.weapon !== 'PISTOL' && this.weapon !== 'AXE' && this.weapon !== 'SWORD' && this.weapon !== 'SNIPER' && !isClassicBow) {
      this.ammo--;
      if (this.ammo <= 0) {
        if (this.characterId === 'jessica') {
          this.weapon = this.skin === 'classic' ? 'BOW' : 'SNIPER';
          this.ammo = Infinity;
          game.addFloatingText(this.x, this.y - 10, this.skin === 'classic' ? 'ARCO CYBER' : 'SNIPER HEXTECH', '#38bdf8');
        } else if (this.characterId === 'claudio') {
          this.weapon = this.skin === 'classic' ? 'AXE' : 'SWORD';
          this.ammo = Infinity;
          game.addFloatingText(this.x, this.y - 10, this.skin === 'classic' ? 'MACHADO LEVIATÃ' : 'KATANA DO VENTO', '#38bdf8');
        } else {
          this.weapon = 'PISTOL';
          this.ammo = Infinity;
          game.addFloatingText(this.x, this.y - 10, 'PISTOL', '#ffffff');
        }
      }
    }
  }

  spawnWeaponProjectiles(game, sx, sy, dx, dy) {
    const speed = 14;
    const isJess = this.characterId === 'jessica';
    const dmgMult = isJess ? 1.25 : 1.0;
    const prevLen = game.projectiles.length;

    switch (this.weapon) {
      case 'SNIPER':
        this.headshotCount = (this.headshotCount || 0) + 1;
        if (this.headshotCount % 4 === 0) {
          audio.playSniperShot(true);
          const hs = new Projectile(sx, sy, dx * 32, dy * 32, 'sniper_headshot', 360, true, 7, 1.4);
          hs.pierceLeft = 2;
          hs.hitSet = new Set();
          hs.fromJessica = true;
          hs.bossKnockback = 28;
          game.projectiles.push(hs);
          game.triggerScreenShake(5, 0.12);
          game.addFloatingText(sx, sy - 20, '🎯 HEADSHOT!', '#fbbf24', 13);
        } else {
          audio.playSniperShot(false);
          const sb = new Projectile(sx, sy, dx * 28, dy * 28, 'sniper_bullet', 170, true, 4.5, 1.5);
          sb.fromJessica = true;
          sb.bossKnockback = 15;
          game.projectiles.push(sb);
          game.triggerScreenShake(2, 0.05);
        }
        break;

      case 'BOW':

        audio.playBowShot();
        this.bowCombo = (this.bowCombo || 0) + 1;
        if (this.bowCombo % 6 === 0) {
          audio.playBowSpecial();
          const bombArr = new Projectile(sx, sy, dx * 20, dy * 20 - 1.5, 'bomb_arrow', 220, true, 7, 2.0);
          bombArr.fromJessica = true;
          game.projectiles.push(bombArr);
          game.triggerScreenShake(4.5, 0.1);
          game.addFloatingText(sx, sy - 22, '💥 BOMB ARROW!', '#fbbf24', 13);
        } else if (this.bowCombo % 3 === 0) {

          audio.playBowSpecial();
          for (let i = -1; i <= 1; i++) {
            const spread = i * 0.12;
            const adx = dx * Math.cos(spread) - dy * Math.sin(spread);
            const ady = dx * Math.sin(spread) + dy * Math.cos(spread);
            const triArr = new Projectile(sx, sy, adx * 22, ady * 22, 'arrow', 95, true, 5, 1.6);
            triArr.fromJessica = true;
            game.projectiles.push(triArr);
          }
          game.triggerScreenShake(3, 0.08);
          game.addFloatingText(sx, sy - 20, '🏹 TRIPLE ARROW!', '#00d9ff', 12);
        } else {

          const arr = new Projectile(sx, sy, dx * 24, dy * 24, 'arrow', 85, true, 5, 1.8);
          arr.fromJessica = true;
          game.projectiles.push(arr);
          game.triggerScreenShake(1.5, 0.04);
        }
        break;

      case 'HMG':
        audio.playShootHMG();
        const spreadAngle = (Math.random() - 0.5) * 0.08;
        const hmgDx = dx * Math.cos(spreadAngle) - dy * Math.sin(spreadAngle);
        const hmgDy = dx * Math.sin(spreadAngle) + dy * Math.cos(spreadAngle);
        game.projectiles.push(new Projectile(sx, sy, hmgDx * 18, hmgDy * 18, 'bullet', 72, true, 4.5));
        game.triggerScreenShake(1.5, 0.05);
        break;

      case 'SHOTGUN':
        audio.playShootShotgun();
        for (let i = -3; i <= 3; i++) {
          const sAngle = i * 0.09;
          const sdx = dx * Math.cos(sAngle) - dy * Math.sin(sAngle);
          const sdy = dx * Math.sin(sAngle) + dy * Math.cos(sAngle);
          const pelletSpeed = 14 + Math.random() * 3;
          game.projectiles.push(new Projectile(sx, sy, sdx * pelletSpeed, sdy * pelletSpeed, 'shotgun', 56, true, 5, 0.38));
        }
        game.triggerScreenShake(5, 0.15);
        break;

      case 'ROCKET':
        audio.playShootRocket();
        game.projectiles.push(new Projectile(sx, sy, dx * 10.5, dy * 10.5, 'rocket', 340, true, 6.5, 2.5, true));
        game.triggerScreenShake(3.5, 0.1);
        break;

      case 'FLAME':
        audio.playShootFlame();
        for (let i = 0; i < 2; i++) {
          const fAngle = (Math.random() - 0.5) * 0.2;
          const fdx = dx * Math.cos(fAngle) - dy * Math.sin(fAngle);
          const fdy = dx * Math.sin(fAngle) + dy * Math.cos(fAngle);
          game.projectiles.push(new Projectile(sx, sy, fdx * (8.5 + Math.random() * 3), fdy * (8.5 + Math.random() * 3), 'flame', 48, true, 10 + Math.random() * 6, 0.34));
        }
        break;

      case 'LASER':
        audio.playShootLaser();
        game.projectiles.push(new Projectile(sx, sy, dx * 22, dy * 22, 'laser', 68, true, 4.5, 0.85));
        game.triggerScreenShake(1.2, 0.05);
        break;

      default:
        audio.playShootPistol();
        game.projectiles.push(new Projectile(sx, sy, dx * speed, dy * speed, 'bullet', 18, true, 3.5));
        game.triggerScreenShake(1, 0.04);
        break;
    }

    if (isJess && this.weapon !== 'SNIPER') {
      for (let i = prevLen; i < game.projectiles.length; i++) {
        const pr = game.projectiles[i];
        if (pr) {
          pr.damage = Math.round(pr.damage * dmgMult);
          pr.fromJessica = true;
          pr.bossKnockback = (this.weapon === 'SHOTGUN' || this.weapon === 'ROCKET') ? 16 : 8;
        }
      }
    }
  }

  throwGrenade(game) {
    if (this.grenades <= 0) return;
    this.grenades--;

    if (this.characterId === 'jessica' && this.weapon === 'SNIPER') {
      audio.playSniperShot(true);
      const gvx = this.facing * 12;
      const gvy = -5.5;
      const trap = new Projectile(this.x + this.width / 2, this.y + 12, gvx, gvy, 'hextech_trap', 340, true, 8, 1.9, false, true);
      trap.fromJessica = true;
      trap.bossKnockback = 24;
      game.projectiles.push(trap);
      game.addFloatingText(this.x, this.y - 18, '⚡ ARMADILHA HEXTECH!', '#00d9ff', 12);
      return;
    }

    if (this.characterId === 'jessica' && this.weapon === 'BOW') {

      audio.playBowShot();
      audio.playBowSpecial();
      const gvx = this.facing * 18;
      const gvy = -3;
      game.projectiles.push(new Projectile(this.x + this.width / 2, this.y + 12, gvx, gvy, 'bomb_arrow', 200, true, 7, 2.0));
      game.addFloatingText(this.x, this.y - 15, '💥 BOMB ARROW!', '#00d9ff', 12);
      return;
    }

    const gvx = this.facing * 7 + this.vx * 0.5;
    const gvy = -7;
    game.projectiles.push(new Projectile(this.x + this.width / 2, this.y + 10, gvx, gvy, 'grenade', 140, true, 6, 1.8, false, true));
    game.addFloatingText(this.x, this.y - 12, 'BOMBA!', '#ff3300');
  }

  tryEnterSlug(game) {
    if (this.inSlug) {

      this.inSlug = false;
      if (this.slugRef) {
        this.slugRef.isOccupied = false;
        this.x = this.slugRef.x - 20;
        this.y = this.slugRef.y - 20;
        this.vy = -7;
        this.slugRef = null;
      }
      this.isInvulnerable = true;
      this.invulnerableTimer = 1.0;
      return;
    }


    const slug = game.slugs.find(s => {
      if (!s || s.destroyed || s.isOccupied) return false;
      const dist = Math.hypot((s.x + s.width / 2) - (this.x + this.width / 2), (s.y + s.height / 2) - (this.y + this.height / 2));
      return dist < 65;
    });

    if (slug) {
      this.inSlug = true;
      this.slugRef = slug;
      slug.isOccupied = true;
      slug.driverCharacterId = this.characterId;
      slug.driverPlayerIndex = this.playerIndex;


      if (this.slugBonus && !slug.tarmaBuffed) {
        slug.tarmaBuffed = true;
        slug.maxHp = 400;
        slug.hp = Math.min(slug.maxHp, slug.hp + 100);
        slug.cannons += 5;
        slug.speed = 5.4;
        game.addFloatingText(slug.x + 20, slug.y - 35, 'TARMA SLUG UPGRADE! +100 HP +5 CANNONS', '#ffcc00', 12);
      }

      audio.playSlugEnter();
      audio.announce("OK!");
      game.addFloatingText(slug.x + 20, slug.y - 20, 'SLUG READY!', '#00d9ff');
    }
  }

  takeDamage(amount, arg2, arg3) {
    const game = resolveGameInstance(arg2, arg3);
    if (!game || this.isInvulnerable || this.isDead) return;

    if (this.inSlug && this.slugRef) {
      this.slugRef.takeDamage(amount, game);
      return;
    }

    if (this.perkShieldEnabled && this.perkShieldReady) {
      this.perkShieldReady = false;
      this.perkShieldTimer = 18 * (this.perkCooldownMult || 1);
      this.isInvulnerable = true;
      this.invulnerableTimer = 0.7;
      if (audio.playPerfectDodge) audio.playPerfectDodge();
      if (audio.vibrate) audio.vibrate([25, 15, 25]);
      game.addFloatingText(this.x + this.width / 2, this.y - 24, '🛡️ ESCUDO ABSORVEU!', '#38bdf8', 13);
      return;
    }


    if (this.damageResistance) {
      amount *= this.damageResistance;
    }
    if (this.isSpinning || this.isExecuting) {
      amount *= 0.8;
    }
    if (typeof game.getDifficultyModifiers === 'function') {
      amount *= game.getDifficultyModifiers().enemyDmgMult;
    }

    this.hp -= amount;
    this.isInvulnerable = true;
    this.invulnerableTimer = 0.90;
    if (game.boss && !game.boss.isDead) game.bossFightDamaged = true;
    if (typeof game.resetCombo === 'function') game.resetCombo();
    audio.playHit();
    if (audio.vibrate) audio.vibrate([32, 20, 32]);
    game.triggerScreenShake(4, 0.12);
    game.spawnBlood(this.x + this.width / 2, this.y + this.height / 2);

    if (this.hp <= 0) {
      this.die(game);
    }
  }

  die(game) {
    this.isDead = true;
    this.hp = 0;
    this.isExecuting = false;
    this.isSpinning = false;
    this.isAttacking = false;
    this.dashTimer = 0;
    this.inSlug = false;
    this.slugRef = null;
    this.lives = Math.max(0, this.lives - 1);
    this.respawnTimer = 2.5;
    if (game.boss && !game.boss.isDead) game.bossFightDied = true;
    game.runDeaths = (game.runDeaths || 0) + 1;
    if (typeof game.resetCombo === 'function') game.resetCombo();
    game.spawnExplosion(this.x + this.width / 2, this.y + this.height / 2, 40);
    audio.playExplosion(false);
    if (audio.vibrate) audio.vibrate([60, 35, 70]);

    if (this.lives <= 0) {
      game.checkAllPlayersDead();
    }
  }

  respawn(game) {
    if (this.lives <= 0) return;
    this.isDead = false;
    this.hp = this.maxHp || 100;
    
    if (this.characterId === 'claudio') {
      this.weapon = this.skin === 'classic' ? 'AXE' : 'SWORD';
      this.ammo = Infinity;
      this.hasWarPaint = true;
      this.swordStacks = 0;
      this.swordStackTimer = 0;
      this.grenades = 15;
    } else if (this.characterId === 'jessica') {
      this.weapon = this.skin === 'classic' ? 'BOW' : 'SNIPER';
      this.ammo = Infinity;
      this.headshotCount = 0;
      this.grenades = this.skin === 'classic' ? 14 : 12;
    } else {
      this.weapon = 'PISTOL';
      this.ammo = Infinity;
      this.grenades = 10;
    }

    this.isInvulnerable = true;
    this.invulnerableTimer = 2.5;
    this.isExecuting = false;
    this.isSpinning = false;
    this.isAttacking = false;
    this.dashTimer = 0;
    this.inSlug = false;
    this.slugRef = null;
    this.x = game.camera.x + 80 + (this.playerIndex * 40);
    this.y = 80;
    this.vx = 0;
    this.vy = 0;
  }

  equipWeapon(type, ammoCount, game) {

    if (this.characterId === 'claudio' && type !== 'AXE' && type !== 'SWORD') {
      if (this.skin === 'classic') {
        game.addFloatingText(this.x, this.y - 20, 'MACHADO LEVIATÃ ETERNO!', '#fb923c', 11);
        audio.playAxeSwing();
      } else {
        game.addFloatingText(this.x, this.y - 20, 'ESPADA DO VENTO ETERNA!', '#38bdf8', 11);
        audio.playSwordSlash(0);
      }
      return;
    }

    this.weapon = type;
    if (type === 'AXE') {
      this.hasWarPaint = true;
    }
    const finalAmmo = Math.round(ammoCount * (this.pickupMultiplier || 1.0));
    this.ammo = finalAmmo;
    this.score += 500;

    let announceName = "OK!";
    switch (type) {
      case 'AXE': announceName = "LEVIATHAN AXE"; audio.playAxeHit(); break;
      case 'BOW': announceName = "CYBER BOW"; audio.playBowSpecial(); break;
      case 'HMG': announceName = "HEAVY MACHINE GUN"; break;
      case 'SHOTGUN': announceName = "SHOTGUN"; break;
      case 'ROCKET': announceName = "ROCKET LAUNCHER"; break;
      case 'FLAME': announceName = "FLAME SHOT"; break;
      case 'LASER': announceName = "LASER GUN"; break;
    }

    audio.announce(announceName);
    game.addFloatingText(this.x, this.y - 20, announceName + "!", '#ffcc00', 13);
  }
}


class WindCloneAlly {
  constructor(x, y, ownerIndex = 0, ownerRef = null) {
    this.x = x;
    this.y = y;
    this.width = 30;
    this.height = 46;
    this.vx = (ownerRef ? ownerRef.facing : 1) * 7.5;
    this.vy = -2.5;
    this.onGround = false;
    this.facing = ownerRef ? ownerRef.facing : 1;
    this.ownerIndex = ownerIndex;
    this.ownerRef = ownerRef;
    this.life = 10.0;
    this.maxLife = 10.0;
    this.hitsLeft = 6;
    this.maxHits = 6;
    this.invulnTimer = 0.5;
    this.autoSlashTimer = 0.35;
    this.isAttacking = false;
    this.attackAnimTimer = 0;
    this.swordComboStep = 0;
    this.isSpinning = false;
    this.spinAngle = 0;
    this.spinTickTimer = 0;
    this.animTime = 0;
    this.afterimages = [];
    this.afterimageTimer = 0;
    this.snapSlashLine = null;
    this.isDead = false;
  }

  takeHit(game) {
    if (this.isDead || this.invulnTimer > 0) return;
    this.hitsLeft--;
    this.invulnTimer = 0.45;
    game.spawnSpark(this.x + this.width / 2, this.y + this.height / 2);
    if (this.hitsLeft <= 0) {
      this.detonateSpiritSnap(game, false);
    }
  }

  mirrorSlash(game, comboStep = 0) {
    if (this.isDead) return;
    this.isAttacking = true;
    this.attackAnimTimer = 0.22;
    this.swordComboStep = comboStep % 2;

    const target = game.getClosestEnemy(this.x + this.width / 2, this.y + this.height / 2);
    if (target) {
      this.facing = (target.x + target.width / 2) >= (this.x + this.width / 2) ? 1 : -1;
    }

    const maxW = (game.map && game.map.width) ? game.map.width : 7200;
    this.x = Math.max(10, Math.min(maxW - this.width - 10, this.x + this.facing * 14));
    game.resolveHorizontalCollision(this);

    const cx = this.x + this.width / 2;
    const cy = this.y + this.height / 2;
    const range = 138;

    if (game.projectiles && game.projectiles.length > 0) {
      for (let pi = game.projectiles.length - 1; pi >= 0; pi--) {
        const pr = game.projectiles[pi];
        if (!pr || pr.isPlayer || pr.type === 'erasure_beam') continue;
        if (Math.hypot(pr.x - cx, pr.y - cy) < range * 0.88 && Math.abs(pr.y - cy) < 74) {
          game.spawnSpark(pr.x, pr.y);
          game.projectiles.splice(pi, 1);
        }
      }
    }

    const slashDmg = 240;
    game.enemies.forEach(e => {
      const ecx = e.x + e.width / 2;
      const ecy = e.y + e.height / 2;
      const dx = ecx - cx;
      if (Math.hypot(dx, ecy - cy) < range && (dx * this.facing > -28) && Math.abs(ecy - cy) < 86) {
        const finalSlash = (typeof arcadeModes !== 'undefined' && arcadeModes.applyDamagePerks)
          ? arcadeModes.applyDamagePerks(game, slashDmg, false).damage
          : (game && game.isBossRush ? Math.round(slashDmg * 1.5) : slashDmg);
        if (e.takeDamage) e.takeDamage(finalSlash, Math.atan2(0, this.facing), game);
        if (e.vx !== undefined && !e.isBoss) {
          e.vx = this.facing * 6;
          e.vy = -2.5;
        }
        game.spawnSpark(ecx, ecy);
      }
    });

    if (game.boss && !game.boss.isDead) {
      const bcx = game.boss.x + game.boss.width / 2;
      const bcy = game.boss.y + game.boss.height / 2;
      const bossPad = Math.max(36, (game.boss.width || 60) * 0.55);
      if (Math.hypot(bcx - cx, bcy - cy) < range + bossPad) {
        const finalBossSlash = (typeof arcadeModes !== 'undefined' && arcadeModes.applyDamagePerks)
          ? arcadeModes.applyDamagePerks(game, slashDmg, true).damage
          : (game && game.isBossRush ? Math.round(slashDmg * 1.5) : slashDmg);
        game.boss.takeDamage(finalBossSlash, game);
        game.spawnSpark(bcx, bcy);
      }
    }
  }

  mirrorTornado(game) {
    if (this.isDead) return;
    const cx = this.x + this.width / 2;
    const cy = this.y + this.height / 2;
    const target = game.getClosestEnemy(cx, cy);
    if (target) {
      this.facing = (target.x + target.width / 2) >= cx ? 1 : -1;
    }

    const specTornado = new Projectile(
      cx + this.facing * 22,
      cy - 6,
      this.facing * 14.2,
      0,
      'spectral_tornado',
      290,
      true,
      36,
      1.55
    );
    specTornado.hitSet = new Set();
    game.projectiles.push(specTornado);
  }

  mirrorSpin(game) {
    if (this.isDead) return;
    this.isSpinning = true;
    this.spinAngle = 0;
    this.spinTickTimer = 0;
  }

  detonateSpiritSnap(game, swapPositions = false) {
    if (this.isDead) return;
    this.isDead = true;

    const owner = (game.players && game.players[this.ownerIndex]) || this.ownerRef || game.player;
    const x1 = this.x + this.width / 2;
    const y1 = this.y + this.height / 2;
    let x2 = x1;
    let y2 = y1;

    if (owner && !owner.isDead) {
      x2 = owner.x + owner.width / 2;
      y2 = owner.y + owner.height / 2;
      owner.cloneCooldown = 6.5;

      if (swapPositions && !owner.inSlug) {
        const oldX = owner.x;
        const oldY = owner.y;
        owner.x = this.x;
        owner.y = this.y;
        owner.vy = -3.5;
        owner.facing = this.facing;
        owner.isInvulnerable = true;
        owner.invulnerableTimer = Math.max(owner.invulnerableTimer, 0.7);
        x2 = oldX + owner.width / 2;
        y2 = oldY + owner.height / 2;
      }
    }

    const segDx = x2 - x1;
    const segDy = y2 - y1;
    const segLenSq = segDx * segDx + segDy * segDy;
    const distToSegment = (px, py) => {
      if (segLenSq < 1) return Math.hypot(px - x1, py - y1);
      const t = Math.max(0, Math.min(1, ((px - x1) * segDx + (py - y1) * segDy) / segLenSq));
      return Math.hypot(px - (x1 + t * segDx), py - (y1 + t * segDy));
    };

    const snapDmg = swapPositions ? 410 : 330;
    let hitAny = 0;
    game.enemies.forEach(e => {
      const ecx = e.x + e.width / 2;
      const ecy = e.y + e.height / 2;
      if (distToSegment(ecx, ecy) < 92) {
        const finalSnap = (typeof arcadeModes !== 'undefined' && arcadeModes.applyDamagePerks)
          ? arcadeModes.applyDamagePerks(game, snapDmg, false).damage
          : (game && game.isBossRush ? Math.round(snapDmg * 1.5) : snapDmg);
        if (e.takeDamage) e.takeDamage(finalSnap, 0, game);
        e.vy = -7;
        game.spawnSpark(ecx, ecy);
        hitAny++;
      }
    });

    if (game.boss && !game.boss.isDead) {
      const bcx = game.boss.x + game.boss.width / 2;
      const bcy = game.boss.y + game.boss.height / 2;
      const pad = Math.max(55, (game.boss.width || 80) * 0.6);
      if (distToSegment(bcx, bcy) < 96 + pad) {
        const finalBossSnap = (typeof arcadeModes !== 'undefined' && arcadeModes.applyDamagePerks)
          ? arcadeModes.applyDamagePerks(game, snapDmg, true).damage
          : (game && game.isBossRush ? Math.round(snapDmg * 1.5) : snapDmg);
        game.boss.takeDamage(finalBossSnap, game);
        game.spawnSpark(bcx, bcy);
        hitAny++;
      }
    }

    if (!game.spiritSlashFlashes) game.spiritSlashFlashes = [];
    game.spiritSlashFlashes.push({ x1, y1, x2, y2, life: 0.34, maxLife: 0.34 });

    for (let i = 0; i < 12; i++) {
      const frac = i / 11;
      game.particles.push({
        type: 'spark',
        x: x1 + segDx * frac,
        y: y1 + segDy * frac,
        vx: (Math.random() - 0.5) * 8,
        vy: -2 - Math.random() * 5,
        life: 0.32,
        maxLife: 0.32
      });
    }

    if (audio.playWindSpiritSnap) audio.playWindSpiritSnap();
    else audio.playSwordSlash(1);
    game.triggerScreenShake(swapPositions ? 11 : 7, 0.24);
    const snapLabel = swapPositions
      ? (hitAny > 0 ? '⚡ TROCA SOMBRIA: MARCA DETONADA! ⚡' : '👻 TROCA DAS SOMBRAS!')
      : '⚔️ CORTE DE RETORNO ESPIRITUAL!';
    game.addFloatingText((x1 + x2) * 0.5, Math.min(y1, y2) - 34, snapLabel, '#f43f5e', 14);
  }

  update(dt, game) {
    if (this.isDead) return false;
    this.animTime += dt;
    this.life -= dt;
    if (this.life <= 0) {
      this.detonateSpiritSnap(game, false);
      return false;
    }

    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.autoSlashTimer > 0) this.autoSlashTimer -= dt;
    if (this.attackAnimTimer > 0) {
      this.attackAnimTimer -= dt;
      if (this.attackAnimTimer <= 0) this.isAttacking = false;
    }

    if (this.isSpinning) {
      this.spinAngle += dt * 18;
      this.spinTickTimer -= dt;
      if (this.spinTickTimer <= 0) {
        this.spinTickTimer = 0.10;
        const cx = this.x + this.width / 2;
        const cy = this.y + this.height / 2;
        game.enemies.forEach(e => {
          if (Math.hypot((e.x + e.width / 2) - cx, (e.y + e.height / 2) - cy) < 122) {
            const cloneSpinDmg = (typeof arcadeModes !== 'undefined' && arcadeModes.applyDamagePerks)
              ? arcadeModes.applyDamagePerks(game, 95, false).damage
              : (game && game.isBossRush ? Math.round(95 * 1.5) : 95);
            if (e.takeDamage) e.takeDamage(cloneSpinDmg, 0, game);
          }
        });
        if (game.boss && !game.boss.isDead) {
          if (Math.hypot((game.boss.x + game.boss.width / 2) - cx, (game.boss.y + game.boss.height / 2) - cy) < 195) {
            const cloneBossSpinDmg = (typeof arcadeModes !== 'undefined' && arcadeModes.applyDamagePerks)
              ? arcadeModes.applyDamagePerks(game, 95, true).damage
              : (game && game.isBossRush ? Math.round(95 * 1.5) : 95);
            game.boss.takeDamage(cloneBossSpinDmg, game);
          }
        }
      }
      if (this.spinAngle >= Math.PI * 2) {
        this.isSpinning = false;
        this.spinAngle = 0;
      }
    }

    this.afterimageTimer -= dt;
    if (this.afterimageTimer <= 0 && (Math.abs(this.vx) > 2.2 || this.isAttacking || this.isSpinning)) {
      this.afterimageTimer = 0.065;
      this.afterimages.push({ x: this.x, y: this.y, facing: this.facing, life: 0.18 });
      if (this.afterimages.length > 3) this.afterimages.shift();
    }
    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      this.afterimages[i].life -= dt;
      if (this.afterimages[i].life <= 0) this.afterimages.splice(i, 1);
    }

    const owner = (game.players && game.players[this.ownerIndex]) || this.ownerRef || game.player;
    const target = game.getClosestEnemy(this.x + this.width / 2, this.y + this.height / 2);

    if (target) {
      const tcx = target.x + target.width / 2;
      const tcy = target.y + target.height / 2;
      const cx = this.x + this.width / 2;
      const cy = this.y + this.height / 2;
      const dx = tcx - cx;
      const dy = tcy - cy;

      if (Math.abs(dx) > 52) {
        this.vx = Math.sign(dx) * 6.6;
        this.facing = Math.sign(dx) || this.facing;
      } else {
        this.vx *= 0.65;
        this.facing = dx >= 0 ? 1 : -1;
      }

      if (this.onGround && dy < -48 && Math.abs(dx) < 220) {
        this.vy = -10.8;
        this.onGround = false;
      }

      if (this.autoSlashTimer <= 0 && Math.abs(dx) < 118 && Math.abs(dy) < 84) {
        this.autoSlashTimer = 0.48;
        this.mirrorSlash(game, (this.swordComboStep + 1) % 2);
      }
    } else if (owner && !owner.isDead) {
      const guardX = owner.x + (owner.facing || 1) * 58;
      const dx = guardX - this.x;
      if (Math.abs(dx) > 16) {
        this.vx = Math.sign(dx) * Math.min(5.8, Math.abs(dx) * 0.16);
        this.facing = Math.sign(dx) || owner.facing;
      } else {
        this.vx *= 0.7;
        this.facing = owner.facing || this.facing;
      }
      if (this.onGround && owner.y < this.y - 45) {
        this.vy = -10.4;
        this.onGround = false;
      }
    }

    if (owner && !owner.isDead && Math.hypot(owner.x - this.x, owner.y - this.y) > 560) {
      this.x = owner.x + (owner.facing || 1) * 54;
      this.y = owner.y - 12;
      this.vy = 0;
    }

    this.vy += 0.48;
    if (this.vy > 13) this.vy = 13;
    this.x += this.vx;
    const maxW = game.isBossRush
      ? ((game.canvas && game.canvas.width) ? game.canvas.width : 960)
      : ((game.map && game.map.width) ? game.map.width : 7200);
    this.x = Math.max(8, Math.min(maxW - this.width - 8, this.x));
    game.resolveHorizontalCollision(this);
    this.y += this.vy;
    this.onGround = false;
    game.resolveVerticalCollision(this);

    if (this.y > game.canvas.height + 60 && owner) {
      this.x = owner.x + (owner.facing || 1) * 40;
      this.y = owner.y - 20;
      this.vy = 0;
    }
    return true;
  }
}

class StudentAlly {
  constructor(x, y, role = 'book', ownerIndex = 0, ownerRef = null) {
    this.x = x;
    this.y = y;
    this.width = 24;
    this.height = 34;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.facing = ownerRef ? ownerRef.facing : 1;
    this.role = role;
    this.name = role === 'book' ? 'LÉO' : (role === 'pencil' ? 'BIA' : 'GABI');
    this.ownerIndex = ownerIndex;
    this.ownerRef = ownerRef;
    this.life = 15.0;
    this.maxLife = 15.0;
    this.hitsLeft = 5;
    this.maxHits = 5;
    this.invulnTimer = 0.4;
    this.attackCooldown = 0.35 + Math.random() * 0.3;
    this.animTime = Math.random() * 6;
    this.slotOffset = role === 'book' ? -52 : (role === 'pencil' ? -26 : 36);
    this.isDead = false;
  }

  takeHit(game) {
    if (this.isDead || this.invulnTimer > 0) return;
    this.hitsLeft--;
    this.invulnTimer = 0.5;
    audio.playHit();
    game.spawnSpark(this.x + this.width / 2, this.y + this.height / 2);
    if (this.hitsLeft <= 0) {
      this.isDead = true;
      game.spawnSmoke(this.x + this.width / 2, this.y + this.height / 2, 10);
      game.addFloatingText(this.x, this.y - 12, `${this.name} RECUOU!`, '#f87171', 10);
    }
  }

  update(dt, game) {
    if (this.isDead) return false;
    this.animTime += dt;
    this.life -= dt;
    if (this.life <= 0) {
      this.isDead = true;
      game.spawnSmoke(this.x + this.width / 2, this.y + this.height / 2, 8);
      return false;
    }
    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.attackCooldown > 0) this.attackCooldown -= dt;

    const owner = (game.players && game.players[this.ownerIndex]) || this.ownerRef || game.player;
    if (owner && !owner.isDead) {
      const desiredX = owner.x + this.slotOffset * (owner.facing || 1);
      const dx = desiredX - this.x;
      if (Math.abs(dx) > 14) {
        this.vx = Math.sign(dx) * Math.min(4.8, Math.abs(dx) * 0.14);
        this.facing = Math.sign(dx) || this.facing;
      } else {
        this.vx *= 0.7;
        this.facing = owner.facing || this.facing;
      }
      if (this.onGround && (owner.y < this.y - 45 || Math.abs(dx) > 220)) {
        this.vy = -10.0;
        this.onGround = false;
      }
      if (Math.hypot(owner.x - this.x, owner.y - this.y) > 460) {
        this.x = owner.x + this.slotOffset;
        this.y = owner.y - 12;
        this.vy = 0;
      }
    }

    this.vy += 0.48;
    if (this.vy > 13) this.vy = 13;
    this.x += this.vx;
    this.y += this.vy;
    this.onGround = false;
    game.resolveVerticalCollision(this);
    if (this.y > game.canvas.height + 60 && owner) {
      this.x = owner.x;
      this.y = owner.y - 20;
      this.vy = 0;
    }

    const target = game.getClosestEnemy(this.x + this.width / 2, this.y + this.height / 2);
    if (target && this.attackCooldown <= 0) {
      const tx = target.x + target.width / 2;
      const ty = target.y + target.height / 2;
      const sx = this.x + this.width / 2;
      const sy = this.y + this.height * 0.45;
      const dist = Math.hypot(tx - sx, ty - sy);
      if (dist < 560) {
        const ndx = (tx - sx) / (dist || 1);
        const ndy = (ty - sy) / (dist || 1);
        this.facing = ndx >= 0 ? 1 : -1;

        if (this.role === 'book') {
          this.attackCooldown = 0.78;
          game.projectiles.push(new Projectile(sx, sy, ndx * 13.5, ndy * 13.5, 'student_book', 86, true, 9, 1.8));
        } else if (this.role === 'pencil') {
          this.attackCooldown = 0.44;
          game.projectiles.push(new Projectile(sx, sy, ndx * 18, ndy * 18, 'student_pencil', 72, true, 6, 1.5));
        } else {
          this.attackCooldown = 0.68;
          const letterProj = new Projectile(sx, sy, ndx * 12.5, ndy * 12.5, 'student_letter', 80, true, 9, 2.1, true);
          const chars = ['A', 'B', 'C', 'E', 'O', '★'];
          letterProj.glyph = chars[Math.floor(Math.random() * chars.length)];
          game.projectiles.push(letterProj);
        }
      }
    }
    return true;
  }
}

class PetAlly {
  constructor(x, y, petType = 'persa', ownerIndex = 0, ownerRef = null) {
    this.x = x;
    this.y = y;
    this.width = 30;
    this.height = 30;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.facing = ownerRef ? ownerRef.facing : 1;
    this.isPet = true;
    this.petType = petType;
    this.name = petType === 'persa' ? 'PERSA' : (petType === 'poodle' ? 'CACHORRINHO' : 'FELINO');
    this.ownerIndex = ownerIndex;
    this.ownerRef = ownerRef;
    this.life = 16.0;
    this.maxLife = 16.0;
    this.hitsLeft = 5;
    this.maxHits = 5;
    this.invulnTimer = 0.45;
    this.attackCooldown = 0.3 + Math.random() * 0.25;
    this.pounceTimer = 0;
    this.animTime = Math.random() * 6;
    this.slotOffset = petType === 'persa' ? -58 : (petType === 'poodle' ? -24 : 38);
    this.isDead = false;
  }

  takeHit(game) {
    if (this.isDead || this.invulnTimer > 0) return;
    this.hitsLeft--;
    this.invulnTimer = 0.55;
    audio.playHit();
    game.spawnSpark(this.x + this.width / 2, this.y + this.height / 2);
    if (this.hitsLeft <= 0) {
      this.isDead = true;
      game.spawnSmoke(this.x + this.width / 2, this.y + this.height / 2, 10);
      game.addFloatingText(this.x, this.y - 12, `🐾 ${this.name} RECUOU!`, '#fbbf24', 10);
    }
  }

  update(dt, game) {
    if (this.isDead) return false;
    this.animTime += dt;
    this.life -= dt;
    if (this.life <= 0) {
      this.isDead = true;
      game.spawnSmoke(this.x + this.width / 2, this.y + this.height / 2, 8);
      return false;
    }
    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.attackCooldown > 0) this.attackCooldown -= dt;
    if (this.pounceTimer > 0) this.pounceTimer -= dt;

    const owner = (game.players && game.players[this.ownerIndex]) || this.ownerRef || game.player;
    const target = game.getClosestEnemy(this.x + this.width / 2, this.y + this.height / 2);

    if (owner && !owner.isDead && this.pounceTimer <= 0) {
      const desiredX = owner.x + this.slotOffset * (owner.facing || 1);
      const dx = desiredX - this.x;
      if (Math.abs(dx) > 12) {
        this.vx = Math.sign(dx) * Math.min(5.6, Math.abs(dx) * 0.16);
        this.facing = Math.sign(dx) || this.facing;
      } else {
        this.vx *= 0.72;
        this.facing = owner.facing || this.facing;
      }
      if (this.onGround && (owner.y < this.y - 42 || Math.abs(dx) > 210)) {
        this.vy = -10.5;
        this.onGround = false;
      }
      if (Math.hypot(owner.x - this.x, owner.y - this.y) > 480) {
        this.x = owner.x + this.slotOffset;
        this.y = owner.y - 12;
        this.vy = 0;
      }
    }

    this.vy += 0.48;
    if (this.vy > 13) this.vy = 13;
    this.x += this.vx;
    this.y += this.vy;
    this.onGround = false;
    game.resolveVerticalCollision(this);
    if (this.y > game.canvas.height + 60 && owner) {
      this.x = owner.x;
      this.y = owner.y - 20;
      this.vy = 0;
    }

    if (target && this.attackCooldown <= 0) {
      const tx = target.x + target.width / 2;
      const ty = target.y + target.height / 2;
      const sx = this.x + this.width / 2;
      const sy = this.y + this.height * 0.5;
      const dist = Math.hypot(tx - sx, ty - sy);

      if (dist < 115 && this.onGround) {
        this.facing = tx >= sx ? 1 : -1;
        this.vx = this.facing * 7.5;
        this.vy = -5.8;
        this.onGround = false;
        this.pounceTimer = 0.30;
        this.attackCooldown = 0.55;
        const pounceDmg = (typeof arcadeModes !== 'undefined' && arcadeModes.applyDamagePerks)
          ? arcadeModes.applyDamagePerks(game, 110, Boolean(target.isBoss)).damage
          : (game && game.isBossRush ? Math.round(110 * 1.5) : 110);
        if (target.takeDamage) target.takeDamage(pounceDmg, game, true);
        game.spawnSpark(tx, ty);
        game.addFloatingText(tx, ty - 18, `🐾 BOTE! -${pounceDmg}`, '#fbbf24', 10);
      } else if (dist < 580) {
        const ndx = (tx - sx) / (dist || 1);
        const ndy = (ty - sy) / (dist || 1);
        this.facing = ndx >= 0 ? 1 : -1;
        this.pounceTimer = 0.16;

        if (this.petType === 'persa') {
          this.attackCooldown = 0.62;
          game.projectiles.push(new Projectile(sx, sy, ndx * 16.5, ndy * 16.5, 'pet_claw_ice', 90, true, 9, 1.7));
        } else if (this.petType === 'poodle') {
          this.attackCooldown = 0.58;
          game.projectiles.push(new Projectile(sx, sy, ndx * 15.0, ndy * 15.0, 'pet_bark', 96, true, 11, 1.8));
        } else {
          this.attackCooldown = 0.52;
          game.projectiles.push(new Projectile(sx, sy, ndx * 17.5, ndy * 17.5, 'pet_claw_fire', 88, true, 9, 1.7));
        }
      }
    }
    return true;
  }
}

class Enemy {
  constructor(x, y, type = 'soldier', biome = 'tokyo') {
    this.id = Math.random();
    this.x = x;
    this.y = y;
    this.type = type;
    this.biome = biome;
    this.facing = -1;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.flashTimer = 0;
    this.attackFlashTimer = 0;
    this.pounceTimer = 0;
    this.pounceCooldown = 0.6 + Math.random() * 0.8;
    this.meleeHitCooldown = 0;
    this.shootTimer = 0.55 + Math.random() * 1.0;
    this.animTime = Math.random() * 10;

    const biomeMults = {
      tokyo: 1.0,
      brazil: 1.16,
      europe: 1.32,
      egypt: 1.48,
      newyork: 1.68,
      symbiote_city: 1.45,
      latveria: 1.65,
      ruined_library: 1.85
    };
    const mult = biomeMults[biome] || 1.2;
    this.tierMult = mult;

    switch (type) {
      case 'beast':
        this.width = 38;
        this.height = 42;
        this.hp = Math.round(135 * mult);
        this.maxHp = this.hp;
        this.speed = 4.1 + (mult - 1) * 0.9;
        this.scoreValue = 350;
        break;

      case 'shield':
        this.width = 36;
        this.height = 48;
        this.hp = Math.round(230 * mult);
        this.maxHp = this.hp;
        this.speed = 2.1 + (mult - 1) * 0.4;
        this.scoreValue = 400;
        break;

      case 'rocket_trooper':
        this.width = 32;
        this.height = 46;
        this.hp = Math.round(135 * mult);
        this.maxHp = this.hp;
        this.speed = 2.2 + (mult - 1) * 0.35;
        this.scoreValue = 350;
        break;

      case 'drone':
        this.width = 38;
        this.height = 34;
        this.hp = Math.round(120 * mult);
        this.maxHp = this.hp;
        this.speed = 3.1 + (mult - 1) * 0.55;
        this.scoreValue = 450;
        this.baseY = y;
        break;

      default:
        this.width = 30;
        this.height = 46;
        this.hp = Math.round(95 * mult);
        this.maxHp = this.hp;
        this.speed = 2.75 + (mult - 1) * 0.45;
        this.scoreValue = 220;
        break;
    }
  }

  update(dt, player, game) {
    this.animTime += dt;
    if (this.flashTimer > 0) this.flashTimer -= dt;
    if (this.attackFlashTimer > 0) this.attackFlashTimer -= dt;
    if (this.pounceTimer > 0) this.pounceTimer -= dt;
    if (this.pounceCooldown > 0) this.pounceCooldown -= dt;
    if (this.meleeHitCooldown > 0) this.meleeHitCooldown -= dt;
    this.shootTimer -= dt;

    const distToPlayer = (player.x + player.width / 2) - (this.x + this.width / 2);
    const dyToPlayer = (player.y + player.height / 2) - (this.y + this.height / 2);
    const absDist = Math.abs(distToPlayer);
    this.facing = distToPlayer >= 0 ? 1 : -1;

    if (this.type === 'drone') {
      const targetOffset = absDist > 120 ? Math.sign(distToPlayer) * this.speed : -Math.sign(distToPlayer) * this.speed * 0.4;
      this.x += targetOffset;
      const maxMapW = (game.map && game.map.width) ? game.map.width : 7200;
      this.x = Math.max(8, Math.min(maxMapW - this.width - 8, this.x));
      this.y = this.baseY + Math.sin(game.time * 4.6 + this.id * 6) * 38 + Math.cos(game.time * 2.3 + this.id) * 14;

      if (this.shootTimer <= 0 && absDist < 560) {
        this.shootTimer = Math.max(1.05, 1.85 - (this.tierMult - 1) * 0.4) + Math.random() * 0.55;
        this.attackFlashTimer = 0.25;
        const sx = this.x + this.width / 2 + this.facing * 12;
        const sy = this.y + this.height * 0.65;
        const angle = Math.atan2((player.y + 20) - sy, (player.x + 15) - sx);
        const bSpd = 9.2;
        game.projectiles.push(new Projectile(sx, sy, Math.cos(angle) * bSpd, Math.sin(angle) * bSpd, 'bullet', 16, false, 4.2));
        game.projectiles.push(new Projectile(sx - this.facing * 6, sy + 5, Math.cos(angle + 0.09) * (bSpd * 0.92), Math.sin(angle + 0.09) * (bSpd * 0.92), 'bullet', 14, false, 4));
        audio.playShootPistol();
      }
      return;
    }

    if (this.type === 'beast') {
      if (this.pounceTimer <= 0) {
        this.vx = this.facing * this.speed;
      }
      if (this.onGround && this.pounceCooldown <= 0 && absDist < 220 && absDist > 45) {
        this.vy = dyToPlayer < -45 ? -11.6 : -9.4;
        this.vx = this.facing * (this.speed * 1.95);
        this.onGround = false;
        this.pounceTimer = 0.5;
        this.pounceCooldown = 1.35 + Math.random() * 0.5;
        this.attackFlashTimer = 0.35;
      }

      this.vy += 0.52;
      if (this.vy > 14) this.vy = 14;
      this.x += this.vx;
      const maxMapW = (game.map && game.map.width) ? game.map.width : 7200;
      if (this.x < 8) {
        this.x = 8;
        if (this.vx < 0) this.vx = 0;
      } else if (this.x > maxMapW - this.width - 8) {
        this.x = maxMapW - this.width - 8;
        if (this.vx > 0) this.vx = 0;
      }
      game.resolveHorizontalCollision(this);
      this.y += this.vy;
      this.onGround = false;
      game.resolveVerticalCollision(this);

      if (!player.isDead && this.meleeHitCooldown <= 0 && absDist < 34 && Math.abs(dyToPlayer) < 38) {
        this.meleeHitCooldown = 0.72;
        this.attackFlashTimer = 0.25;
        player.takeDamage(20, game);
      }
      return;
    }

    if (this.type === 'shield') {
      if (absDist > 55) {
        const rushMult = (absDist < 155 && this.pounceCooldown <= 0) ? 2.1 : 1.0;
        if (rushMult > 1.5 && this.pounceTimer <= 0) {
          this.pounceTimer = 0.45;
          this.pounceCooldown = 2.4;
        }
        this.vx = this.facing * this.speed * (this.pounceTimer > 0 ? 2.1 : 1.0);
      } else {
        this.vx = 0;
        if (!player.isDead && this.meleeHitCooldown <= 0 && Math.abs(dyToPlayer) < 40) {
          this.meleeHitCooldown = 0.9;
          player.takeDamage(18, game);
        }
      }
    } else {
      if (absDist > 230) {
        this.vx = this.facing * this.speed;
      } else if (absDist < 95) {
        this.vx = -this.facing * this.speed * 0.8;
      } else {
        this.vx = Math.sin(this.animTime * 3 + this.id * 5) * (this.speed * 0.45);
      }
      if (this.onGround && dyToPlayer < -65 && absDist < 240 && Math.random() < 0.025) {
        this.vy = -10.2;
        this.onGround = false;
      }
    }

    if (this.shootTimer <= 0 && absDist < 580) {
      const baseCd = this.type === 'rocket_trooper' ? 1.55 : (this.type === 'shield' ? 1.35 : 1.15);
      this.shootTimer = Math.max(0.75, baseCd - (this.tierMult - 1) * 0.28) + Math.random() * 0.65;
      this.attackFlashTimer = 0.22;
      this.performAttack(player, game);
    }

    this.vy += 0.48;
    if (this.vy > 14) this.vy = 14;

    this.x += this.vx;
    const maxMapW = game.isBossRush
      ? ((game.canvas && game.canvas.width) ? game.canvas.width : 960)
      : ((game.map && game.map.width) ? game.map.width : 7200);
    if (this.x < 8) {
      this.x = 8;
      if (this.vx < 0) this.vx = 0;
    } else if (this.x > maxMapW - this.width - 8) {
      this.x = maxMapW - this.width - 8;
      if (this.vx > 0) this.vx = 0;
    }
    game.resolveHorizontalCollision(this);

    this.y += this.vy;
    this.onGround = false;
    game.resolveVerticalCollision(this);
  }

  performAttack(player, game) {
    const sx = this.x + (this.facing === 1 ? this.width + 6 : -6);
    const sy = this.y + 18;
    const rawAng = Math.atan2((player.y + player.height * 0.45) - sy, (player.x + player.width * 0.5) - sx);

    if (this.type === 'rocket_trooper') {
      const rSpd = 8.8;
      game.projectiles.push(new Projectile(sx, sy - 4, Math.cos(rawAng) * rSpd, Math.sin(rawAng) * rSpd * 0.65, 'rocket', 26, false, 5.5, 3.0, true));
      audio.playShootRocket();
    } else if (this.type === 'shield') {
      const bSpd = 9.8;
      game.projectiles.push(new Projectile(sx, sy + 2, this.facing * bSpd, Math.sin(rawAng) * 2.2, 'bullet', 16, false, 4));
      audio.playShootPistol();
    } else {
      if (Math.random() < 0.28 && Math.abs(player.x - this.x) < 360) {
        game.projectiles.push(new Projectile(sx, sy - 8, this.facing * 6.2, -6.8, 'grenade', 32, false, 5.5, 2.0, false, true));
      } else {
        const bSpd = 10.4;
        const vyAim = Math.max(-5.5, Math.min(5.5, Math.sin(rawAng) * bSpd));
        game.projectiles.push(new Projectile(sx, sy, this.facing * bSpd, vyAim, 'bullet', 16, false, 3.8));
        if (this.tierMult >= 1.25) {
          game.projectiles.push(new Projectile(sx - this.facing * 10, sy + 2, this.facing * (bSpd * 0.94), vyAim * 0.9, 'bullet', 14, false, 3.6));
        }
        audio.playShootPistol();
      }
    }
  }

  takeDamage(amount, bulletAngle, arg3) {
    const game = resolveGameInstance(arg3, bulletAngle);
    if (!game || this.hp <= 0) return;
    const angleNum = typeof bulletAngle === 'number' ? bulletAngle : 0;
    if (this.type === 'shield') {
      const isFromFront = (this.facing === 1 && Math.cos(angleNum) < 0) || (this.facing === -1 && Math.cos(angleNum) > 0);
      if (isFromFront) {
        amount *= 0.18;
        game.spawnSpark(this.x + (this.facing === 1 ? this.width : 0), this.y + 20);
      }
    }

    this.hp -= amount;
    this.flashTimer = 0.08;
    if (typeof game.registerComboHit === 'function') game.registerComboHit();
    game.spawnBlood(this.x + this.width / 2, this.y + this.height / 2);

    if (this.hp <= 0) {
      this.die(game);
    }
  }

  die(game) {
    this.hp = 0;
    awardCombatPoints(game, this.scoreValue, this.x, this.y - 12, null, '#ffcc00', 12);
    game.spawnExplosion(this.x + this.width / 2, this.y + this.height / 2, 28);
    audio.playExplosion(false);

    const roll = Math.random();
    if (roll < 0.11) {
      game.pickups.push(new Pickup(this.x, this.y, 'FOOD'));
    } else if (roll < 0.16) {
      const crates = ['HMG', 'SHOTGUN', 'LASER', 'BOMB'];
      game.pickups.push(new Pickup(this.x, this.y, crates[Math.floor(Math.random() * crates.length)]));
    }
  }
}




class Boss {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.baseY = y;
    this.width = 260;
    this.height = 240;



    this.hp = 18000;
    this.maxHp = 18000;
    this.flashTimer = 0;
    this.phase = 1;
    this.isDead = false;
    this.isBoss = true;
    this.lastAttack = null;



    this.state = 'INTRO';
    this.stateTimer = 1.4;
    this.attackCooldown = 1.45;


    this.vx = 0;
    this.vy = 0;
    this.facing = -1;
    this.targetFacing = -1;
    this.turnTimer = 0;
    this.speed = 2.35;
    this.chaseDistance = 230;
    this.stepTimer = 0;
    this.stepCount = 0;
    this.rushDamageTimer = 0;
    this.rushPulseTimer = 0;


    this.animTime = 0;
    this.bodyBob = 0;
    this.targetBodyBob = 0;
    this.bodyLean = 0;
    this.targetBodyLean = 0;
    this.headAngle = 0;
    this.targetHeadAngle = 0;
    this.cannonAngle = 0;
    this.spineGlow = 0.3;
    this.recoilX = 0;
    this.impactWobble = 0;
    this.impactTilt = 0;
    this.impactOffsetY = 0;
    this.chargeParticles = [];
    this.cinematicX = null;
    this.cinematicY = null;
    this.cinematicScale = 1;
    this.cinematicOpacity = 1;
    this.cinematicTilt = 0;
    this.hiddenByDragon = false;


    this.laserActive = false;
    this.laserTimer = 0;
    this.laserDamageCooldown = 0;


    this.minArenaX = 3800;
    this.maxArenaX = 5120;
  }

  update(dt, player, game) {
    this.animTime += dt;
    if (this.flashTimer > 0) this.flashTimer -= dt;



    if (this.isDead || this.state === 'DYING') {
      this.laserActive = false;
      return;
    }

    if (this.stateTimer > 0) this.stateTimer -= dt;
    if (this.attackCooldown > 0) this.attackCooldown -= dt;
    if (this.laserDamageCooldown > 0) this.laserDamageCooldown -= dt;
    this.impactWobble = Math.max(0, this.impactWobble - dt * 2.8);
    this.impactTilt += (0 - this.impactTilt) * 7 * dt;
    this.impactOffsetY += (0 - this.impactOffsetY) * 11 * dt;


    this.recoilX += (0 - this.recoilX) * 5 * dt;
    

    this.bodyBob += (this.targetBodyBob - this.bodyBob) * 8 * dt;
    this.bodyLean += (this.targetBodyLean - this.bodyLean) * 6 * dt;
    this.headAngle += (this.targetHeadAngle - this.headAngle) * 10 * dt;



    const hpRatio = this.hp / this.maxHp;
    const nextPhase = hpRatio < 0.35 ? 3 : (hpRatio < 0.7 ? 2 : 1);
    if (nextPhase > this.phase) this.enterPhase(nextPhase, game);


    const targetP = game.getClosestPlayer(this.x + this.width / 2, this.y + this.height / 2);
    const distToTarget = (targetP.x + targetP.width / 2) - (this.x + this.width / 2);
    const absDist = Math.abs(distToTarget);

    this.targetFacing = distToTarget > 0 ? 1 : -1;

    const angleToTarget = Math.atan2((targetP.y + 20) - (this.y + 60), (targetP.x + 15) - (this.x + (this.facing === 1 ? this.width : 0)));
    this.targetHeadAngle = Math.max(-0.45, Math.min(0.45, angleToTarget));
    this.cannonAngle = this.headAngle;


    this.updateChargeParticles(dt);




    switch (this.state) {
      case 'INTRO':

        this.spineGlow = 0.5 + Math.sin(this.animTime * 10) * 0.4;
        if (this.stateTimer <= 0) {
          game.triggerScreenShake(14, 0.5);
          audio.playMechaRoar();
          game.spawnExplosion(this.x + 40, this.y + this.height - 10, 45);
          game.spawnExplosion(this.x + this.width - 40, this.y + this.height - 10, 45);
          this.state = 'IDLE';
          this.stateTimer = 1.0;
        }
        break;

      case 'IDLE':
        this.vx = 0;
        this.targetBodyBob = Math.sin(this.animTime * 3) * 4;
        this.targetBodyLean = 0;
        this.spineGlow = 0.3 + Math.sin(this.animTime * 4) * 0.2;


        if (this.facing !== this.targetFacing) {
          this.turnTimer += dt;
          if (this.turnTimer > 0.35) {
            this.facing = this.targetFacing;
            this.turnTimer = 0;
          }
        } else {
          this.turnTimer = 0;
        }


        if (this.attackCooldown <= 0 && this.stateTimer <= 0) {
          this.decideNextAction(absDist, game);
        }
        break;

      case 'WALK': {


        const chaseDirection = distToTarget >= 0 ? 1 : -1;
        this.facing = chaseDirection;
        this.targetFacing = chaseDirection;
        this.vx = chaseDirection * this.speed;
        const walkGait = Math.sin(this.animTime * 7.2);
        this.targetBodyBob = walkGait * 3.5 + Math.abs(walkGait) * 5;
        this.targetBodyLean = this.facing * (0.07 + walkGait * 0.035);
        this.spineGlow = 0.4 + Math.sin(this.animTime * 6) * 0.2;


        this.stepTimer += dt;
        if (this.stepTimer >= 0.32) {
          this.stepTimer = 0;
          this.stepCount++;
          game.triggerScreenShake(4, 0.15);
          audio.playMechaStep();
          const footX = this.x + (this.stepCount % 2 === 0 ? 50 : this.width - 50);
          game.spawnDust(footX, this.y + this.height - 5);
        }


        if ((this.facing === -1 && this.x <= this.minArenaX) || (this.facing === 1 && this.x >= this.maxArenaX)) {
          this.vx = 0;
          this.state = 'IDLE';
          this.stateTimer = 0.5;
        }



        if (absDist <= this.chaseDistance || this.stateTimer <= 0) {
          this.vx = 0;
          this.decideNextAction(absDist, game);
        }
        break;
      }

      case 'RUSH': {


        const rushDirection = this.rushDirection || this.facing;
        this.facing = rushDirection;
        const rushMultiplier = this.phase === 3 ? 5.1 : (this.phase === 2 ? 4.45 : 3.8);
        this.vx = rushDirection * this.speed * rushMultiplier;
        const rushGait = Math.sin(this.animTime * 13);
        this.targetBodyBob = rushGait * 5 + Math.abs(rushGait) * 7;
        this.targetBodyLean = rushDirection * (0.16 + rushGait * 0.05);
        this.spineGlow = 1.2;

        this.stepTimer += dt;
        if (this.stepTimer >= 0.11) {
          this.stepTimer = 0;
          game.triggerScreenShake(8, 0.14);
          game.spawnDust(this.x + this.width / 2, this.y + this.height - 5);
          game.spawnSpark(this.x + (rushDirection === 1 ? 12 : this.width - 12), this.y + this.height - 46);
        }

        this.rushDamageTimer = Math.max(0, (this.rushDamageTimer || 0) - dt);
        if (this.rushDamageTimer <= 0) {
          this.rushDamageTimer = 0.2;
          const impactX = this.x + (rushDirection === 1 ? this.width + 52 : -52);
          const rushDamage = this.phase === 3 ? 78 : (this.phase === 2 ? 64 : 50);
          this.damagePlayersNear(impactX, this.y + this.height * 0.58, 205, rushDamage, game);
          game.spawnExplosion(impactX, this.y + this.height * 0.62, 26);
        }

        if (this.stateTimer <= 0 || (rushDirection === -1 && this.x <= this.minArenaX) || (rushDirection === 1 && this.x >= this.maxArenaX)) {
          this.vx = 0;
          this.state = 'IDLE';
          this.stateTimer = 0.45;
          this.attackCooldown = 1.1;
        }
        break;
      }

      case 'PREPARE_LASER':

        this.vx = 0;
        this.targetBodyBob = -6;
        this.targetBodyLean = -this.facing * 0.15;
        this.spineGlow = 1.0 + (1 - this.stateTimer / 0.7) * 1.2;


        if (Math.random() < 0.6) {
          const mouthX = this.x + (this.facing === 1 ? this.width + 10 : -10);
          const mouthY = this.y + 65;
          const rad = 60 + Math.random() * 50;
          const ang = Math.random() * Math.PI * 2;
          this.chargeParticles.push({
            x: mouthX + Math.cos(ang) * rad,
            y: mouthY + Math.sin(ang) * rad,
            tx: mouthX,
            ty: mouthY,
            life: 0.35,
            maxLife: 0.35
          });
        }

        if (this.stateTimer <= 0) {

          this.state = 'FIRE_LASER';
          this.stateTimer = 1.3;
          this.laserActive = true;
          audio.playProtonBeam();
          game.addFloatingText(this.x + this.width / 2, this.y - 30, '⚡ PROTON SCREAM! ⚡', '#ff0033', 16);
          this.recoilX = -this.facing * 18;
        }
        break;

      case 'FIRE_LASER':

        this.vx = 0;
        this.laserActive = true;
        this.spineGlow = 2.0;
        this.bodyBob = Math.sin(this.animTime * 30) * 2;
        this.bodyLean = -this.facing * 0.14;
        this.recoilX -= this.facing * 12 * dt;


        game.triggerScreenShake(7.5, 0.15);


        if (this.laserDamageCooldown <= 0) {
          this.laserDamageCooldown = 0.12;
          this.checkLaserCollisions(game);
        }


        if (Math.random() < 0.7) {
          const beamLen = 950;
          const hitX = this.x + (this.facing === 1 ? this.width + Math.random() * beamLen : -Math.random() * beamLen);
          game.spawnSpark(hitX, this.y + 65 + (Math.random() - 0.5) * 20);
        }

        if (this.stateTimer <= 0) {
          this.laserActive = false;
          this.state = 'RECOIL_LASER';
          this.stateTimer = 0.5;
          this.attackCooldown = this.phase === 3 ? 1.8 : 2.5;
        }
        break;

      case 'RECOIL_LASER':

        this.laserActive = false;
        this.spineGlow = Math.max(0.3, this.stateTimer / 0.5);
        this.bodyBob = 0;
        this.bodyLean = 0;


        if (Math.random() < 0.5) {
          game.spawnSmoke(this.x + (this.facing === 1 ? 30 : this.width - 30), this.y + 40, 10);
        }

        if (this.stateTimer <= 0) {
          this.state = 'IDLE';
          this.stateTimer = 0.6;
        }
        break;

      case 'MISSILE_SALVO':
        this.vx = 0;
        this.bodyBob = -2;
        this.spineGlow = 0.8;

        if (this.stateTimer <= 0) {
          this.state = 'IDLE';
          this.stateTimer = 0.8;
          this.attackCooldown = 2.4;
        }
        break;

      case 'TITAN_STOMP':
        this.vx = 0;
        if (this.stateTimer <= 0) {
          this.state = 'IDLE';
          this.stateTimer = 0.7;
          this.attackCooldown = 2.2;
        }
        break;

      case 'DYING':
        this.vx = 0;
        this.laserActive = false;
        this.spineGlow = Math.random() * 2.0;
        this.bodyBob = Math.sin(this.animTime * 20) * 3;
        break;
    }


    this.x += this.vx;
    this.x = Math.max(this.minArenaX, Math.min(this.maxArenaX, this.x));
  }

  decideNextAction(distToPlayer, game) {

    const choices = [];



    if (distToPlayer > 440) {
      choices.push('WALK', 'WALK', 'WALK', 'MISSILE_SALVO');
    } else if (distToPlayer > this.chaseDistance) {
      choices.push('WALK', 'PREPARE_LASER', 'MISSILE_SALVO', 'WALK');
    } else {

      choices.push('TITAN_STOMP', 'TITAN_STOMP', 'PREPARE_LASER');
    }



    if (distToPlayer > 180 && distToPlayer < 980) {
      choices.push('RUSH');
      if (this.phase >= 2) choices.push('RUSH', 'RUSH');
      if (this.phase === 3) choices.push('RUSH');
    }



    let nextAction = choices[Math.floor(Math.random() * choices.length)];
    if (nextAction === this.lastAttack && choices.length > 1) {
      const alternatives = choices.filter(choice => choice !== this.lastAttack);
      nextAction = alternatives[Math.floor(Math.random() * alternatives.length)];
    }
    this.lastAttack = nextAction;

    if (nextAction === 'WALK') {
      this.state = 'WALK';


      this.stateTimer = 2.8 + Math.random() * 1.4;
      this.stepTimer = 0;
    } else if (nextAction === 'RUSH') {
      this.executeRush(game);
    } else if (nextAction === 'PREPARE_LASER') {
      this.state = 'PREPARE_LASER';
      this.stateTimer = 0.65;
      audio.playLaserCharge();
    } else if (nextAction === 'MISSILE_SALVO') {
      this.executeMissileSalvo(game);
    } else if (nextAction === 'TITAN_STOMP') {
      this.executeTitanStomp(game);
    }
  }

  executeRush(game) {
    this.state = 'RUSH';
    this.stateTimer = this.phase === 3 ? 1.45 : (this.phase === 2 ? 1.22 : 1.05);
    this.rushDirection = this.targetFacing;
    this.facing = this.rushDirection;
    this.stepTimer = 0;
    this.rushDamageTimer = 0;
    this.rushPulseTimer = 0;
    audio.playMechaRoar();
    game.triggerScreenShake(12, 0.25);
    game.addFloatingText(this.x + this.width / 2, this.y - 25, '⚠️ TITAN BREAKER CHARGE! ⚠️', '#ff3300', 15);
  }

  executeMissileSalvo(game) {
    this.state = 'MISSILE_SALVO';
    this.stateTimer = 1.2;
    const attackRunId = game.runId;
    audio.playBossWarning();
    game.addFloatingText(this.x + this.width / 2, this.y - 25, '🚀 MISSILE SWARM! 🚀', '#ffaa00', 14);

    const count = this.phase === 3 ? 10 : (this.phase === 2 ? 7 : 5);
    for (let i = 0; i < count; i++) {
      game.scheduleGameTask(i * 0.14, () => {
        if (game.runId !== attackRunId || game.boss !== this || this.isDead || game.cinematicActive || game.state !== 'PLAYING') return;
        const sx = this.x + (this.facing === 1 ? 40 + i * 15 : this.width - 40 - i * 15);
        const sy = this.y - 15;
        const target = game.getClosestPlayer(sx, sy);
        const tx = target.x + target.width / 2;
        const ty = target.y + target.height / 2;
        const angle = Math.atan2(ty - sy, tx - sx);
        const spread = (i - (count - 1) / 2) * 0.08;
        const speed = 8.5;
        game.projectiles.push(new Projectile(
          sx, sy, Math.cos(angle + spread) * speed, Math.sin(angle + spread) * speed,
          'rocket', this.phase === 3 ? 48 : 40, false, 6, 3.5, true
        ));
        audio.playShootRocket();
        game.spawnSmoke(sx, sy, 8);
      });
    }
  }

  executeTitanStomp(game) {
    this.state = 'TITAN_STOMP';
    this.stateTimer = 1.0;
    const attackRunId = game.runId;
    audio.playExplosion(true);
    game.triggerScreenShake(14, 0.45);
    game.addFloatingText(this.x + this.width / 2, this.y + this.height - 20, '💥 TITAN SEISMIC STOMP! 💥', '#ff3300', 15);


    const waveCount = this.phase === 3 ? 16 : 13;
    for (let i = 0; i < waveCount; i++) {
      game.scheduleGameTask(i * 0.055, () => {
        if (game.runId !== attackRunId || game.boss !== this || this.isDead || game.cinematicActive || game.state !== 'PLAYING') return;
        const groundY = this.y + this.height - 10;
        const sx1 = this.x - i * 40;
        const sx2 = this.x + this.width + i * 40;

        game.spawnExplosion(sx1, groundY, 28);
        game.spawnExplosion(sx2, groundY, 28);
        const stompDamage = this.phase === 3 ? 42 : 34;
        this.damagePlayersNear(sx1, groundY, 64, stompDamage, game);
        this.damagePlayersNear(sx2, groundY, 64, stompDamage, game);


        if (i % 3 === 0) {
          const cannonY = this.y + 90;
          const cannonX = this.x + (this.facing === 1 ? this.width + 10 : -10);
          game.projectiles.push(new Projectile(cannonX, cannonY, this.facing * 17, (Math.random() - 0.5) * 1.5, 'laser', this.phase === 3 ? 36 : 29, false, 6, 1.2));
          audio.playShootLaser();
        }
      });
    }
  }

  checkLaserCollisions(game) {
    const mouthX = this.x + (this.facing === 1 ? this.width + 15 : -15);
    const mouthY = this.y + 65;
    const beamLength = 1000;
    const beamHeight = 44;

    const beamMinX = this.facing === 1 ? mouthX : mouthX - beamLength;
    const beamMaxX = this.facing === 1 ? mouthX + beamLength : mouthX;
    const beamMinY = mouthY - beamHeight / 2;
    const beamMaxY = mouthY + beamHeight / 2;


    game.players.forEach(p => {
      if (p.isDead || p.isInvulnerable) return;
      if (p.x + p.width > beamMinX && p.x < beamMaxX && p.y + p.height > beamMinY && p.y < beamMaxY) {
        p.takeDamage(this.phase === 3 ? 38 : 32, game);
        game.spawnBlood(p.x + p.width / 2, p.y + p.height / 2);
      }
    });


    game.slugs.forEach(s => {
      if (s.destroyed || s.isOccupied) return;
      if (s.x + s.width > beamMinX && s.x < beamMaxX && s.y + s.height > beamMinY && s.y < beamMaxY) {
        s.takeDamage(20, game);
        game.spawnSpark(s.x + s.width / 2, s.y + s.height / 2);
      }
    });
  }

  enterPhase(phase, game) {
    this.phase = phase;
    this.speed = phase === 3 ? 4.1 : 3.15;
    this.chaseDistance = phase === 3 ? 175 : 205;
    this.attackCooldown = 0.8;
    game.triggerScreenShake(phase === 3 ? 12 : 8, 0.35);
    audio.playMechaRoar();
    const label = phase === 3 ? '☢️ NÚCLEO EM FUSÃO! ☢️' : '⚠️ PROTOCOLO DE CAÇA ATIVO! ⚠️';
    game.addFloatingText(this.x + this.width / 2, this.y - 45, label, phase === 3 ? '#ff3300' : '#ffaa00', 16);
  }

  damagePlayersNear(x, y, radius, damage, game) {
    const titanDamage = Math.round(damage * (this.phase === 3 ? 1.22 : 1.12));
    game.players.forEach(player => {
      if (player.isDead || player.isInvulnerable) return;
      const target = player.inSlug && player.slugRef ? player.slugRef : player;
      const centerX = target.x + target.width / 2;
      const centerY = target.y + target.height / 2;
      if (Math.hypot(centerX - x, centerY - y) <= radius) {
        player.takeDamage(titanDamage, game);
        game.spawnDust(centerX, target.y + target.height);
      }
    });
  }

  updateChargeParticles(dt) {
    for (let i = this.chargeParticles.length - 1; i >= 0; i--) {
      const p = this.chargeParticles[i];
      p.life -= dt;
      const progress = 1 - (p.life / p.maxLife);
      p.curX = p.x + (p.tx - p.x) * progress;
      p.curY = p.y + (p.ty - p.y) * progress;
      if (p.life <= 0) {
        this.chargeParticles.splice(i, 1);
      }
    }
  }

  takeDamage(amount, arg2, arg3) {
    if (this.isDead) return;
    const game = resolveGameInstance(arg2, arg3);

    const effectiveDamage = computeBossEffectiveDamage(amount, 300, 0.35, 0.85, game);
    this.hp -= effectiveDamage;
    this.flashTimer = 0.08;
    if (game && typeof game.registerComboHit === 'function') game.registerComboHit();
    const impactStrength = Math.min(1, effectiveDamage / 360);
    this.recoilX += (this.facing === -1 ? 3 : -3) * (1 + impactStrength * 1.8);
    this.impactWobble = Math.min(1.2, this.impactWobble + impactStrength);
    this.impactTilt += -this.facing * impactStrength * 0.13;
    this.impactOffsetY -= impactStrength * 5;

    if (game && game.spawnSpark) {
      game.spawnSpark(this.x + Math.random() * this.width, this.y + Math.random() * this.height);
    }

    if (this.hp <= 0) {
      this.die(game);
    }
  }

  die(game) {
    if (this.isDead && this.state === 'DYING') return;
    this.isDead = true;
    this.state = 'DYING';
    this.hp = 0;
    this.laserActive = false;
    this.cinematicX = this.x;
    this.cinematicY = this.y;
    this.cinematicScale = 1;
    this.cinematicOpacity = 1;
    this.cinematicTilt = this.facing * 0.035;
    const g = game || window.game || window.gameEngine;
    if (g && typeof g.triggerHitStop === 'function') g.triggerHitStop(0.045);
    awardCombatPoints(g, 50000, this.x + this.width / 2, this.y - 25, '👑 MECHAGODZILLA DESTRUÍDO!', '#ffcc00', 18);
    audio.playMechaRoar();

    for (let i = 0; i < 10; i++) {
      if (g && typeof g.scheduleGameTask === 'function') {
        g.scheduleGameTask(i * 0.11, () => {
          g.spawnExplosion(this.x + Math.random() * this.width, this.y + Math.random() * this.height, 65 + Math.random() * 45);
          audio.playExplosion(true);
          g.triggerScreenShake(11, 0.3);
        });
      }
    }

    if (g && g.beginGhidorahTransition) {
      g.beginGhidorahTransition(this);
    } else if (g && g.spawnGhidorahBoss) {
      g.spawnGhidorahBoss();
    } else if (g && g.missionComplete) {
      g.missionComplete();
    }
  }
}




class DragonCinematic {
  constructor(boss, game) {
    this.boss = boss;
    this.state = 'APPROACH';
    this.stateTime = 0;
    this.totalTime = 0;
    this.x = boss.x + 450;
    this.y = boss.y - 250;
    this.scale = 1.2;
    this.facing = -1;
    this.bank = 0;
    this.wingPhase = 0;
    this.tailPhase = 0;
    this.headPhase = 0;
    this.carrying = false;
    this.sweepHit = false;
    this.originX = this.x;
    this.originY = this.y;
    this.game = game;
  }

  transition(nextState) {
    this.state = nextState;
    this.stateTime = 0;
  }

  update(dt, game) {

    if (!this.boss || this.boss.hiddenByDragon) {
      if (typeof debugWarn !== 'undefined') debugWarn('Boss não encontrado no DragonCinematic, pulando para DONE');
      this.state = 'DONE';
      if (game && game.spawnGhidorahBoss) {
        game.spawnGhidorahBoss();
      }
      return;
    }
    
    this.stateTime += dt;
    this.totalTime += dt;
    const wingSpeed = this.state === 'CARRY' ? 14 : 10;
    this.wingPhase += dt * wingSpeed;
    this.tailPhase += dt * 6;
    this.headPhase += dt * 5;

    const boss = this.boss;
    

    if (!boss || typeof boss.x === 'undefined' || typeof boss.y === 'undefined') {
      if (typeof debugWarn !== 'undefined') debugWarn('Boss perdeu propriedades essenciais, finalizando cinemática');
      this.state = 'DONE';
      if (game && game.spawnGhidorahBoss) {
        game.spawnGhidorahBoss();
      }
      return;
    }
    
    const easeOut = t => 1 - Math.pow(1 - Math.min(1, t), 3);

    if (this.state === 'APPROACH') {
      this.facing = -1;
      this.bank = 0.12;
      const progress = easeOut(this.stateTime / 0.55);
      this.x = this.originX + ((boss.x + 20) - this.originX) * progress;
      this.y = this.originY + ((boss.y - 60) - this.originY) * progress;
      this.setFallingBossPose(progress);
      if (this.stateTime >= 0.55) {
        audio.playGhidorahRoar();
        game.triggerDragonClawStrike(boss);
        this.originX = this.x;
        this.originY = this.y;
        this.transition('GRAB');
      }
      return;
    }

    if (this.state === 'GRAB') {
      this.facing = -1;
      this.y = boss.y - 60 + Math.sin(this.wingPhase * 0.7) * 5;
      this.x = boss.x + 20;
      this.carrying = true;
      this.attachBoss();
      if (this.stateTime >= 0.35) {
        game.triggerScreenShake(12, 0.3);
        game.addFloatingText(this.x + 50, this.y - 60, '⚡ O DRAGÃO RECLAMA O TITÃ! ⚡', '#ffd700', 16);
        this.originX = this.x;
        this.originY = this.y;
        this.transition('CARRY');
      }
      return;
    }

    if (this.state === 'CARRY') {
      this.facing = 1;
      this.bank = -0.15;
      const progress = easeOut(this.stateTime / 0.85);
      this.x = this.originX + 750 * progress;
      this.y = this.originY - 350 * progress;
      this.attachBoss();
      if (this.stateTime >= 0.85) {
        if (typeof debugLog !== 'undefined') debugLog('Dragão terminou de carregar o MechaGodzilla, preparando King Ghidorah...');
        if (boss) {
          boss.hiddenByDragon = true;
        }
        this.carrying = false;
        this.state = 'DONE';
        

        if (game) {
          game.cinematicActive = false;
          game.dragon = null;
          

          if (game.spawnGhidorahBoss) {
            if (typeof debugLog !== 'undefined') debugLog('Chamando spawnGhidorahBoss...');
            game.spawnGhidorahBoss();
          } else {
            if (typeof debugError !== 'undefined') debugError('game.spawnGhidorahBoss não encontrado!');
          }
        }
      }
      return;
    }
  }

  attachBoss() {
    if (!this.boss) return;
    this.boss.cinematicX = this.x - (this.facing === 1 ? 70 : 30);
    this.boss.cinematicY = this.y + 35;
    this.boss.cinematicScale = 0.65;
    this.boss.cinematicOpacity = 0.92;
    this.boss.cinematicTilt = this.facing * 0.28;
  }

  setFallingBossPose(progress) {
    if (!this.boss) return;
    this.boss.cinematicX = this.boss.x;
    this.boss.cinematicY = this.boss.y + progress * 8;
    this.boss.cinematicScale = 1;
    this.boss.cinematicOpacity = 0.9;
    this.boss.cinematicTilt = this.boss.facing * 0.15;
  }
}




class KingGhidorahBoss {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.groundY = y;
    this.width = 250;
    this.height = 250;
    this.spriteScale = 1.7;

    this.hp = 22000;
    this.maxHp = 22000;
    this.flashTimer = 0;
    this.phase = 1;
    this.isDead = false;
    this.isBoss = true;
    this.isGhidorah = true;
    this.type = 'GHIDORAH';
    this.phaseLabels = ['TEMPESTADE DOURADA', 'SOBRECARGA GRAVITACIONAL', 'APOCALIPSE ANCESTRAL'];
    this.lastAttack = null;


    this.state = 'INTRO_LANDING';
    this.stateTimer = 2.2;
    this.attackCooldown = 0.85;

    this.vx = 0;
    this.vy = 0;
    this.facing = -1;
    this.targetFacing = -1;
    this.turnTimer = 0;
    this.speed = 3.0;
    this.chaseDistance = 260;
    this.stepTimer = 0;
    this.stepCount = 0;

    this.isFlying = false;
    this.isLanding = false;
    this.isBombarding = false;
    this.sweepStage = 1;
    this.maxSweepTime = 1.8;
    this.maxBurstTime = 1.2;
    this.tornadoDamageTimer = 0;
    this.gravityBeamDamageCooldown = 0;

    this.animTime = 0;
    this.bodyBob = 0;
    this.impactTilt = 0;
    this.recoilX = 0;
    this.cinematicScale = 1;
    this.cinematicOpacity = 1;
    this.cinematicTilt = 0;

    this.minArenaX = 3800;
    this.maxArenaX = 5120;
  }

  update(dt, player, game) {
    this.animTime += dt;
    if (this.flashTimer > 0) this.flashTimer -= dt;
    if (this.stateTimer > 0) this.stateTimer -= dt;
    if (this.attackCooldown > 0) this.attackCooldown -= dt;
    if (this.gravityBeamDamageCooldown > 0) this.gravityBeamDamageCooldown -= dt;
    if (this.tornadoDamageTimer > 0) this.tornadoDamageTimer -= dt;

    this.impactTilt += (0 - this.impactTilt) * 7 * dt;
    this.recoilX += (0 - this.recoilX) * 6 * dt;
    if (this.shockwaves && this.shockwaves.length > 0) {
      this.shockwaves = this.shockwaves.filter(sw => {
        sw.radius += sw.speed * dt;
        sw.life -= dt;
        return sw.life > 0;
      });
    }

    if (this.isDead || this.state === 'DYING') {
      this.vx = 0;
      this.vy = 0;
      return;
    }


    const hpRatio = this.hp / this.maxHp;
    const nextPhase = hpRatio < 0.33 ? 3 : (hpRatio < 0.66 ? 2 : 1);
    if (nextPhase > this.phase) {
      this.enterPhase(nextPhase, game);
    }

    const targetP = game.getClosestPlayer(this.x + this.width / 2, this.y + this.height / 2);
    const distToTarget = (targetP.x + targetP.width / 2) - (this.x + this.width / 2);
    const absDist = Math.abs(distToTarget);

    if (this.state !== 'AERIAL_SWOOP' && this.state !== 'GOLDEN_TORNADO') {
      this.targetFacing = distToTarget >= 0 ? 1 : -1;
    }




    switch (this.state) {
      case 'INTRO_LANDING':
        this.isFlying = false;
        this.bodyBob = Math.sin(this.animTime * 15) * 4;
        if (this.stateTimer <= 0) {
          audio.playGhidorahRoar();
          game.triggerScreenShake(18, 0.6);
          game.cinematicFlash = 0.5;
          game.cinematicFlashColor = '#ffd700';
          game.addFloatingText(this.x + this.width / 2, this.y - 45, '👑 KING GHIDORAH: O TITÃ ANCESTRAL! 👑', '#ffd700', 17);
          this.state = 'ROAR';
          this.stateTimer = 1.4;
          this.attackCooldown = 0.8;
        }
        break;

      case 'IDLE':
      case 'BATTLE_STANCE':
        this.vx = 0;
        this.bodyBob = Math.sin(this.animTime * 3) * 5;


        if (this.facing !== this.targetFacing) {
          this.turnTimer += dt;
          if (this.turnTimer > 0.2) {
            this.facing = this.targetFacing;
            this.turnTimer = 0;
          }
        } else {
          this.turnTimer = 0;
        }

        if (this.attackCooldown <= 0 && this.stateTimer <= 0) {
          this.decideNextAction(absDist, game);
        }
        break;

      case 'WALK': {
        const chaseDir = distToTarget >= 0 ? 1 : -1;
        this.facing = chaseDir;
        this.vx = chaseDir * this.speed * (this.phase === 3 ? 1.4 : (this.phase === 2 ? 1.2 : 1.0));
        this.bodyBob = Math.sin(this.animTime * 8) * 6;

        this.stepTimer += dt;
        if (this.stepTimer >= 0.28) {
          this.stepTimer = 0;
          this.stepCount++;
          game.triggerScreenShake(4, 0.12);
          audio.playMechaStep();
          game.spawnDust(this.x + (this.stepCount % 2 === 0 ? 50 : this.width - 50), this.groundY + this.height - 10);
        }

        if (absDist <= this.chaseDistance || this.stateTimer <= 0) {
          this.vx = 0;
          this.decideNextAction(absDist, game);
        }
        break;
      }

      case 'ROAR':
        this.vx = 0;
        this.bodyBob = Math.sin(this.animTime * 20) * 3;

        if (Math.random() < 0.2) {
          const rx = targetP.x + (Math.random() - 0.5) * 300;
          const ry = targetP.y;
          game.addLightningBolt(rx + (Math.random() - 0.5) * 100, 0, rx, ry);
          game.spawnExplosion(rx, ry, 25);
          this.damagePlayersNear(rx, ry, 60, 25, game);
        }
        if (this.stateTimer <= 0) {
          this.state = 'BATTLE_STANCE';
          this.stateTimer = 0.5;
          this.attackCooldown = 1.0;
        }
        break;

      case 'GRAVITY_BEAMS':
        this.vx = 0;
        this.bodyBob = Math.sin(this.animTime * 35) * 2;
        this.recoilX -= this.facing * 14 * dt;
        game.triggerScreenShake(7, 0.1);

        if (this.gravityBeamDamageCooldown <= 0) {
          this.gravityBeamDamageCooldown = 0.1;
          this.checkGravityBeamCollisions(game);
        }

        if (Math.random() < 0.7) {
          const hitX = this.x + (this.facing === 1 ? this.width + Math.random() * 950 : -Math.random() * 950);
          game.spawnSpark(hitX, this.y + 60 + (Math.random() - 0.5) * 30);
        }

        if (this.stateTimer <= 0) {
          this.state = 'BATTLE_STANCE';
          this.stateTimer = 0.6;
          this.attackCooldown = this.phase === 3 ? 1.2 : 2.0;
        }
        break;

      case 'GROUND_SWEEP_BEAMS':
        this.vx = 0;
        const sweepProgress = 1 - Math.max(0, this.stateTimer / this.maxSweepTime);
        if (sweepProgress < 0.33) this.sweepStage = 1;
        else if (sweepProgress < 0.66) this.sweepStage = 2;
        else this.sweepStage = 3;

        game.triggerScreenShake(6, 0.1);
        const sweepImpactX = this.x + (this.facing === 1 ? 70 : -70) + (this.facing || -1) * (150 + sweepProgress * 700);
        const sweepImpactY = this.groundY + this.height - 15;

        if (Math.random() < 0.6) {
          game.spawnExplosion(sweepImpactX + (Math.random() - 0.5) * 40, sweepImpactY, 30);
          this.damagePlayersNear(sweepImpactX, sweepImpactY, 75, this.phase === 3 ? 38 : 30, game);
        }

        if (this.stateTimer <= 0) {
          this.state = 'BATTLE_STANCE';
          this.stateTimer = 0.5;
          this.attackCooldown = 1.8;
        }
        break;

      case 'GOLDEN_TORNADO': {
        const tornadoDir = this.tornadoDir || this.facing;
        this.facing = tornadoDir;
        this.vx = tornadoDir * 7.5;
        this.bodyBob = Math.sin(this.animTime * 25) * 6;
        game.triggerScreenShake(8, 0.15);


        if (this.tornadoDamageTimer <= 0) {
          this.tornadoDamageTimer = 0.12;
          this.damagePlayersNear(this.x + this.width / 2, this.y + this.height / 2, 130, this.phase === 3 ? 42 : 32, game);
          game.spawnDust(this.x + this.width / 2, this.groundY + this.height - 10);
        }


        if (Math.random() < 0.15) {
          const cycAngle = (Math.random() - 0.5) * 1.2;
          const cycSpeed = 8.0;
          game.projectiles.push(new Projectile(
            this.x + this.width / 2, this.y + this.height / 2,
            Math.cos(cycAngle) * cycSpeed * tornadoDir, Math.sin(cycAngle) * cycSpeed,
            'laser', this.phase === 3 ? 35 : 28, false, 5, 2.5
          ));
        }

        if (this.stateTimer <= 0 || (tornadoDir === -1 && this.x <= this.minArenaX) || (tornadoDir === 1 && this.x >= this.maxArenaX)) {
          this.vx = 0;
          this.state = 'BATTLE_STANCE';
          this.stateTimer = 0.6;
          this.attackCooldown = 1.5;
        }
        break;
      }

      case 'ENERGY_BURST': {
        this.vx = 0;
        const burstProgress = 1 - Math.max(0, this.stateTimer / this.maxBurstTime);
        const curRadius = burstProgress * 380;
        this.damagePlayersNear(this.x + this.width / 2, this.y + this.height / 2, curRadius, this.phase === 3 ? 55 : 45, game);

        if (this.stateTimer <= 0) {
          this.state = 'BATTLE_STANCE';
          this.stateTimer = 0.7;
          this.attackCooldown = 2.0;
        }
        break;
      }

      case 'ASCEND':
        this.vx = 0;
        this.isFlying = true;
        this.y -= 140 * dt;
        this.bodyBob = Math.sin(this.animTime * 12) * 3;
        game.triggerScreenShake(5, 0.1);
        if (this.y <= this.groundY - 220 || this.stateTimer <= 0) {
          this.y = this.groundY - 220;
          this.state = 'AERIAL_HOVER';
          this.stateTimer = 3.5;
        }
        break;

      case 'AERIAL_HOVER':
        this.isFlying = true;
        this.vx = (targetP.x > this.x ? 1 : -1) * 2.2;
        this.y = this.groundY - 220 + Math.sin(this.animTime * 4) * 25;
        this.facing = targetP.x > this.x ? 1 : -1;


        if (Math.random() < (this.phase === 3 ? 0.28 : 0.18)) {
          this.isBombarding = true;
          const sx = this.x + this.width / 2 + (Math.random() - 0.5) * 80;
          const sy = this.y + this.height * 0.7;
          const angle = Math.atan2(targetP.y - sy, targetP.x - sx);
          game.projectiles.push(new Projectile(
            sx, sy, Math.cos(angle) * 7.5, Math.sin(angle) * 7.5,
            'rocket', this.phase === 3 ? 45 : 35, false, 6, 3.0, true
          ));
          audio.playShootRocket();
        } else {
          this.isBombarding = false;
        }

        if (this.stateTimer <= 0) {

          if (Math.random() < 0.6) {
            this.executeAerialSwoop(game);
          } else {
            this.landGround(game);
          }
        }
        break;

      case 'AERIAL_SWOOP': {
        const swoopDir = this.swoopDir || this.facing;
        this.facing = swoopDir;
        this.vx = swoopDir * (this.phase === 3 ? 12.0 : 10.0);

        const swoopProgress = 1 - Math.max(0, this.stateTimer / (this.maxSwoopTime || 1.3));
        this.y = (this.groundY - 220) + Math.sin(swoopProgress * Math.PI) * 190;

        game.triggerScreenShake(9, 0.12);
        this.damagePlayersNear(this.x + this.width / 2, this.y + this.height * 0.7, 140, this.phase === 3 ? 60 : 48, game);

        if (this.stateTimer <= 0 || (swoopDir === -1 && this.x <= this.minArenaX) || (swoopDir === 1 && this.x >= this.maxArenaX)) {
          this.landGround(game);
        }
        break;
      }

      case 'HURT_STAGGER':
        this.vx = 0;
        if (this.stateTimer <= 0) {
          this.state = 'BATTLE_STANCE';
          this.stateTimer = 0.4;
          this.attackCooldown = 0.8;
        }
        break;

      case 'DYING':
        this.vx = 0;
        this.vy = 0;
        this.y = this.groundY;
        this.isFlying = false;
        break;
    }


    this.x += this.vx;
    this.x = Math.max(this.minArenaX, Math.min(this.maxArenaX, this.x));
  }

  landGround(game) {
    this.isFlying = false;
    this.y = this.groundY;
    this.vx = 0;
    this.state = 'BATTLE_STANCE';
    this.stateTimer = 0.6;
    this.attackCooldown = 1.0;
    game.triggerScreenShake(12, 0.3);
    audio.playExplosion(true);
    game.spawnDust(this.x + this.width / 2, this.groundY + this.height - 10);
  }

  executeGravityBeams(game) {
    this.state = 'GRAVITY_BEAMS';
    this.stateTimer = this.phase === 3 ? 1.6 : 1.3;
    audio.playGravityBeams();
    game.triggerScreenShake(8, 0.3);
    game.addFloatingText(this.x + this.width / 2, this.y - 35, '⚡ GRAVITY BEAMS! ⚡', '#ffd700', 16);
  }

  executeGroundSweep(game) {
    this.state = 'GROUND_SWEEP_BEAMS';
    this.maxSweepTime = 1.6;
    this.stateTimer = 1.6;
    audio.playGravityBeams();
    game.addFloatingText(this.x + this.width / 2, this.y - 35, '🔥 VARREDURA TRÍPLICE! 🔥', '#ffaa00', 15);
  }

  executeGoldenTornado(game) {
    this.state = 'GOLDEN_TORNADO';
    this.stateTimer = 1.4;
    this.tornadoDir = this.targetFacing;
    this.facing = this.tornadoDir;
    this.tornadoDamageTimer = 0;
    audio.playGhidorahTornado();
    game.triggerScreenShake(10, 0.35);
    game.addFloatingText(this.x + this.width / 2, this.y - 35, '🌪️ GOLDEN HURRICANE! 🌪️', '#ffd700', 16);
  }

  executeEnergyBurst(game) {
    this.state = 'ENERGY_BURST';
    this.maxBurstTime = 1.1;
    this.stateTimer = 1.1;
    audio.playGhidorahBurst();
    game.triggerScreenShake(16, 0.5);
    game.cinematicFlash = 0.45;
    game.cinematicFlashColor = '#ffd700';
    game.addFloatingText(this.x + this.width / 2, this.y - 45, '💥 GOLDEN SUPERNOVA! 💥', '#ffea00', 17);
  }

  executeAscend(game) {
    this.state = 'ASCEND';
    this.stateTimer = 1.0;
    this.isFlying = true;
    audio.playGhidorahAscend();
    game.triggerScreenShake(9, 0.3);
    game.addFloatingText(this.x + this.width / 2, this.y - 35, '🚀 DECOLAGEM TITÂNICA! 🚀', '#ffe066', 15);
  }

  executeAerialSwoop(game) {
    this.state = 'AERIAL_SWOOP';
    this.maxSwoopTime = 1.3;
    this.stateTimer = 1.3;
    this.swoopDir = this.targetFacing;
    this.facing = this.swoopDir;
    audio.playGhidorahRoar();
    game.triggerScreenShake(12, 0.35);
    game.addFloatingText(this.x + this.width / 2, this.y - 35, '⚡ RASANTE DOURADO! ⚡', '#ffd700', 16);
  }

  decideNextAction(distToPlayer, game) {
    const choices = [];

    if (distToPlayer > 480) {
      choices.push('WALK', 'WALK', 'GRAVITY_BEAMS', 'ASCEND');
      if (this.phase >= 2) choices.push('GOLDEN_TORNADO', 'GROUND_SWEEP');
    } else if (distToPlayer > this.chaseDistance) {
      choices.push('WALK', 'GRAVITY_BEAMS', 'GROUND_SWEEP', 'ROAR');
      if (this.phase >= 2) choices.push('GOLDEN_TORNADO', 'ASCEND');
      if (this.phase === 3) choices.push('ENERGY_BURST');
    } else {

      choices.push('ENERGY_BURST', 'ROAR', 'GROUND_SWEEP', 'GRAVITY_BEAMS');
      if (this.phase >= 2) choices.push('GOLDEN_TORNADO', 'ENERGY_BURST');
    }

    let nextAction = choices[Math.floor(Math.random() * choices.length)];
    if (nextAction === this.lastAttack && choices.length > 1) {
      const alt = choices.filter(c => c !== this.lastAttack);
      nextAction = alt[Math.floor(Math.random() * alt.length)];
    }
    this.lastAttack = nextAction;

    if (nextAction === 'WALK') {
      this.state = 'WALK';
      this.stateTimer = 2.0 + Math.random() * 1.0;
      this.stepTimer = 0;
    } else if (nextAction === 'GRAVITY_BEAMS') {
      this.executeGravityBeams(game);
    } else if (nextAction === 'GROUND_SWEEP') {
      this.executeGroundSweep(game);
    } else if (nextAction === 'GOLDEN_TORNADO') {
      this.executeGoldenTornado(game);
    } else if (nextAction === 'ENERGY_BURST') {
      this.executeEnergyBurst(game);
    } else if (nextAction === 'ASCEND') {
      this.executeAscend(game);
    } else if (nextAction === 'ROAR') {
      this.state = 'ROAR';
      this.stateTimer = 1.3;
      audio.playGhidorahRoar();
      game.triggerScreenShake(12, 0.4);
      game.addFloatingText(this.x + this.width / 2, this.y - 35, '👑 RUGIDO DEVASTADOR! 👑', '#ffd700', 16);
    }
  }

  checkGravityBeamCollisions(game) {
    const mouthX = this.x + (this.facing === 1 ? this.width + 10 : -10);
    const mouthY = this.y + 60;
    const beamLength = 1100;
    const beamHeight = 65;

    const bMinX = this.facing === 1 ? mouthX : mouthX - beamLength;
    const bMaxX = this.facing === 1 ? mouthX + beamLength : mouthX;
    const bMinY = mouthY - beamHeight / 2;
    const bMaxY = mouthY + beamHeight / 2;

    game.players.forEach(p => {
      if (p.isDead || p.isInvulnerable) return;
      if (p.x + p.width > bMinX && p.x < bMaxX && p.y + p.height > bMinY && p.y < bMaxY) {
        p.takeDamage(this.phase === 3 ? 36 : 30, game);
        game.spawnBlood(p.x + p.width / 2, p.y + p.height / 2);
      }
    });

    game.slugs.forEach(s => {
      if (s.destroyed || s.isOccupied) return;
      if (s.x + s.width > bMinX && s.x < bMaxX && s.y + s.height > bMinY && s.y < bMaxY) {
        s.takeDamage(22, game);
        game.spawnSpark(s.x + s.width / 2, s.y + s.height / 2);
      }
    });
  }

  damagePlayersNear(x, y, radius, damage, game) {
    const titanDamage = Math.round(damage * (this.phase === 3 ? 1.22 : 1.12));
    game.players.forEach(player => {
      if (player.isDead || player.isInvulnerable) return;
      const target = player.inSlug && player.slugRef ? player.slugRef : player;
      const cx = target.x + target.width / 2;
      const cy = target.y + target.height / 2;
      if (Math.hypot(cx - x, cy - y) <= radius) {
        player.takeDamage(titanDamage, game);
        game.spawnDust(cx, target.y + target.height);
      }
    });
  }

  enterPhase(phase, game) {
    this.phase = phase;
    this.speed = phase === 3 ? 4.4 : 3.6;
    this.attackCooldown = 0.6;
    game.triggerScreenShake(phase === 3 ? 16 : 10, 0.4);
    audio.playGhidorahRoar();
    const label = phase === 3 ? '⚡ APOCALIPSE ANCESTRAL! ⚡' : '🌩️ SOBRECARGA GRAVITACIONAL! 🌩️';
    game.addFloatingText(this.x + this.width / 2, this.y - 45, label, phase === 3 ? '#ffcc00' : '#ffd700', 17);
  }

  takeDamage(amount, arg2, arg3) {
    if (this.isDead) return;
    const game = resolveGameInstance(arg2, arg3);
    const effectiveDamage = computeBossEffectiveDamage(amount, 300, 0.42, 0.82, game);
    this.hp -= effectiveDamage;
    this.flashTimer = 0.08;
    if (game && typeof game.registerComboHit === 'function') game.registerComboHit();
    this.recoilX += (this.facing === -1 ? 2.5 : -2.5);

    if (game && game.spawnSpark) {
      game.spawnSpark(this.x + Math.random() * this.width, this.y + Math.random() * this.height);
    }

    if (this.hp <= 0) {
      this.die(game);
    }
  }

  die(game) {
    if (this.isDead && this.state === 'DYING') return;
    this.isDead = true;
    this.state = 'DYING';
    this.hp = 0;
    this.isFlying = false;
    this.y = this.groundY;

    const g = game || window.game || window.gameEngine;
    if (g && typeof g.triggerHitStop === 'function') g.triggerHitStop(0.045);
    awardCombatPoints(g, 100000, this.x + this.width / 2, this.y - 35, '👑 KING GHIDORAH DERROTADO!', '#ffd700', 20);
    audio.playGhidorahRoar();

    for (let i = 0; i < 14; i++) {
      if (g && typeof g.scheduleGameTask === 'function') {
        g.scheduleGameTask(i * 0.11, () => {
          const ex = this.x + Math.random() * this.width;
          const ey = this.y + Math.random() * this.height;
          g.spawnExplosion(ex, ey, 75 + Math.random() * 50);
          audio.playExplosion(true);
          g.triggerScreenShake(14, 0.35);
        });
      }
    }

    if (g && g.completeGhidorahBattle) {
      g.completeGhidorahBattle(this);
    }
  }
}




class KingKongBoss {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.groundY = y;
    this.width = 175;
    this.height = 205;
    this.spriteScale = 2.4;

    this.hp = 26000;
    this.maxHp = 26000;
    this.flashTimer = 0;
    this.phase = 1;
    this.isDead = false;
    this.isBoss = true;
    this.isKingKong = true;
    this.type = 'KINGKONG';
    this.phaseLabels = ['FÚRIA URBANA', 'DESTRUIÇÃO TOTAL', 'APOCALIPSE PRIMORDIAL'];
    this.lastAttack = null;


    this.state = 'INTRO_ROAR';
    this.stateTimer = 2.5;
    this.attackCooldown = 0.7;
    this.animTimer = 0;
    this.frameBlend = 0;
    this.deathAnimProgress = 0;

    this.vx = 0;
    this.vy = 0;
    this.gravity = 0.68;
    this.onGround = true;
    this.leapDamaged = false;
    this.facing = -1;
    this.targetFacing = -1;
    this.turnTimer = 0;
    this.speed = 3.4;
    this.runSpeed = 6.8;
    this.chaseDistance = 210;
    this.stepTimer = 0;
    this.stepCount = 0;
    this.comboCount = 0;
    this.maxCombo = 3;

    this.isBerserker = false;
    this.boulderCooldown = 0;
    this.carThrowCooldown = 0;
    this.leapCooldown = 1.5;
    this.buildingClimbCooldown = 9.0;
    this.buildingX = 6840;
    this.buildingW = 190;
    this.buildingH = 420;
    this.diveTargetX = x;
    this.climbPhase = 'NONE';
    this.climbPending = true;
    this.shockwaves = [];

    this.animTime = 0;
    this.bodyBob = 0;
    this.impactTilt = 0;
    this.recoilX = 0;
    this.eyeGlow = 0;
    this.cinematicScale = 1;
    this.cinematicOpacity = 1;
    this.cinematicTilt = 0;

    this.minArenaX = 5200;
    this.maxArenaX = 7150;
  }

  update(dt, player, game) {
    this.animTime += dt;
    this.animTimer = this.animTime;
    if (this.flashTimer > 0) this.flashTimer -= dt;
    if (this.stateTimer > 0) this.stateTimer -= dt;
    if (this.attackCooldown > 0) this.attackCooldown -= dt;
    if (this.boulderCooldown > 0) this.boulderCooldown -= dt;
    if (this.carThrowCooldown > 0) this.carThrowCooldown -= dt;
    if (this.leapCooldown > 0) this.leapCooldown -= dt;
    if (this.buildingClimbCooldown > 0) this.buildingClimbCooldown -= dt;

    this.impactTilt += (0 - this.impactTilt) * 7 * dt;
    this.recoilX += (0 - this.recoilX) * 6 * dt;
    if (this.shockwaves && this.shockwaves.length > 0) {
      this.shockwaves = this.shockwaves.filter(sw => {
        sw.radius += sw.speed * dt;
        sw.life -= dt;
        return sw.life > 0;
      });
    }
    

    this.bodyBob = this.onGround ? (Math.sin(this.animTime * 2.5) * 2 + Math.cos(this.animTime * 1.8) * 1.5) : 0;

    if (this.isDead || this.state === 'DYING') {
      this.vx = 0;
      this.deathAnimProgress = Math.min(1, (this.deathAnimProgress || 0) + dt * 0.85);
      if (!this.onGround) {
        this.vy += this.gravity * dt * 60;
        this.y += this.vy * dt * 60;
        if (this.y >= this.groundY) {
          this.y = this.groundY;
          this.vy = 0;
          this.onGround = true;
        }
      }
      return;
    }


    const hpRatio = this.hp / this.maxHp;
    const nextPhase = hpRatio < 0.30 ? 3 : (hpRatio < 0.65 ? 2 : 1);
    if (nextPhase > this.phase) {
      this.enterPhase(nextPhase, game);
    }

    const targetP = game.getClosestPlayer(this.x + this.width / 2, this.y + this.height / 2);
    const distToTarget = (targetP.x + targetP.width / 2) - (this.x + this.width / 2);
    const absDist = Math.abs(distToTarget);

    if (this.state !== 'THROW_BOULDER' && this.state !== 'THROW_CAR' && this.state !== 'CLIMB_UP' && this.state !== 'CLIMB_HANG' && this.state !== 'BUILDING_DIVE') {
      this.targetFacing = distToTarget >= 0 ? 1 : -1;
    }


    switch (this.state) {
      case 'INTRO_ROAR':
        this.bodyBob = Math.sin(this.animTime * 12) * 6;
        if (this.stateTimer <= 0) {
          audio.playKongRoar();
          game.triggerScreenShake(22, 0.8);
          game.cinematicFlash = 0.5;
          game.cinematicFlashColor = '#ff3300';
          game.addFloatingText(this.x + this.width / 2, this.y - 40, '🦍 KING KONG - O REI DE MANHATTAN! 🦍', '#ff4400', 18);
          this.spawnShockwave(this.x + this.width / 2, this.y + this.height, '#ff5500');
          this.transition('IDLE');
        }
        break;

      case 'IDLE':
        this.vx = 0;
        this.bodyBob = Math.sin(this.animTime * 6) * 2;
        
        if (this.climbPending || (this.phase >= 2 && this.buildingClimbCooldown <= 0 && Math.random() < 0.35)) {
          this.climbPending = false;
          this.startBuildingClimb(targetP, game);
          break;
        }

        if (this.attackCooldown <= 0) {
          if (absDist < 190) {
            const rand = Math.random();
            if (rand < 0.45) {
              this.comboCount = 0;
              this.transition('PUNCH_COMBO');
            } else if (rand < 0.8) {
              this.transition('GROUND_SLAM');
            } else {
              this.transition('CHEST_POUND');
            }
          } else if (absDist < 460) {
            const rand = Math.random();
            if (this.leapCooldown <= 0 && rand < 0.38) {
              this.startSeismicLeap(distToTarget, game);
            } else if (rand < 0.65) {
              this.transition(this.isBerserker ? 'RUN' : 'WALK');
            } else if (rand < 0.84) {
              this.transition('ROAR_TAUNT');
            } else {
              this.transition('GROUND_SLAM');
            }
          } else {
            const rand = Math.random();
            if (this.leapCooldown <= 0 && rand < 0.35) {
              this.startSeismicLeap(distToTarget, game);
            } else if (this.boulderCooldown <= 0 && rand < 0.62) {
              this.transition('THROW_BOULDER');
            } else if (this.carThrowCooldown <= 0 && rand < 0.85) {
              this.transition('THROW_CAR');
            } else {
              this.transition(this.isBerserker ? 'RUN' : 'WALK');
            }
          }
        }
        break;

      case 'WALK':
        this.stepTimer += dt;
        const walkSpeed = this.speed * (this.isBerserker ? 1.5 : 1);
        this.vx = this.targetFacing * walkSpeed;
        this.bodyBob = Math.sin(this.animTime * 7) * 5;
        
        if (this.stepTimer >= 0.38) {
          this.stepTimer = 0;
          this.stepCount++;
          game.triggerScreenShake(5, 0.2);
          audio.playMechaStep();
          game.spawnDust(this.x + (this.facing === 1 ? 40 : this.width - 40), this.y + this.height - 5);
        }

        if (absDist < 170 || this.stateTimer <= 0) {
          this.transition('IDLE');
        }
        break;

      case 'RUN':
        this.stepTimer += dt;
        this.vx = this.targetFacing * this.runSpeed * 1.15;
        this.bodyBob = Math.sin(this.animTime * 16) * 9;
        
        if (this.stepTimer >= 0.18) {
          this.stepTimer = 0;
          game.triggerScreenShake(8, 0.25);
          audio.playMechaStep();
          game.spawnDust(this.x + this.width / 2, this.y + this.height - 5);
          game.spawnSpark(this.x + (this.facing === 1 ? this.width : 0), this.y + this.height - 15);
        }


        if (absDist < 120) {
          this.damageNearbyPlayers(this.x + this.width / 2, this.y + this.height * 0.6, 120, this.phase === 3 ? 50 : 40, game);
          game.triggerScreenShake(12, 0.3);
          this.transition('PUNCH_COMBO');
        } else if (this.stateTimer <= 0) {
          this.transition('IDLE');
        }
        break;

      case 'ROAR_TAUNT':
        this.vx = 0;
        this.bodyBob = Math.sin(this.animTime * 18) * 10;
        
        if (this.stateTimer <= 0) {
          audio.playKongRoar();
          game.triggerScreenShake(16, 0.6);
          game.cinematicFlash = 0.4;
          game.cinematicFlashColor = '#ff4400';
          game.addFloatingText(this.x + this.width / 2, this.y - 30, '🦍 ROAR OF THE PRIMAL KING! 🦍', '#ff3300', 16);
          this.attackCooldown = 0.5;
          this.transition('IDLE');
        }
        break;

      case 'CHEST_POUND':
        this.vx = 0;
        this.bodyBob = Math.sin(this.animTime * 28) * 6;
        
        if (this.stateTimer <= 0) {
          audio.playKongChestPound();
          audio.playKongSlam();
          game.triggerScreenShake(20, 0.6);
          game.cinematicFlash = 0.4;
          game.cinematicFlashColor = '#ffaa00';
          this.damageNearbyPlayers(this.x + this.width / 2, this.y + this.height, 300, this.phase === 3 ? 55 : 42, game);
          

          for (let i = 0; i < 14; i++) {
            const angle = (Math.PI * 2 * i) / 14;
            const dist = 130;
            game.spawnExplosion(
              this.x + this.width / 2 + Math.cos(angle) * dist,
              this.y + this.height - 20 + Math.sin(angle) * dist * 0.3,
              35
            );
          }
          
          this.attackCooldown = 1.4;
          this.transition('IDLE');
        }
        break;

      case 'PUNCH_COMBO': {
        this.vx = this.targetFacing * 1.6;
        const punchDur = this.getStateDuration('PUNCH_COMBO');
        const comboTime = punchDur - this.stateTimer;
        if (comboTime > 0.38 * this.comboCount + 0.15 && this.comboCount < this.maxCombo) {
          this.comboCount++;
          const punchX = this.x + (this.facing === 1 ? this.width + 15 : -15);
          const punchY = this.y + this.height * 0.55;
          
          game.triggerScreenShake(10, 0.3);
          audio.playKongPunch();
          this.impactTilt = this.facing * 0.1;

          this.damageNearbyPlayers(punchX, punchY, 120, this.phase === 3 ? 44 : 34, game);
          
          for (let i = 0; i < 6; i++) {
            game.spawnSpark(punchX + this.facing * (20 + i * 12), punchY + (Math.random() - 0.5) * 35);
          }
        }
        
        if (this.stateTimer <= 0) {
          this.comboCount = 0;
          this.attackCooldown = this.phase === 3 ? 0.7 : 0.95;
          this.transition('IDLE');
        }
        break;
      }

      case 'SEISMIC_LEAP':
        if (this.onGround && !this.leapDamaged) {
          this.leapDamaged = true;
          this.vx = 0;
          audio.playKongSlam();
          game.triggerScreenShake(26, 0.7);
          game.cinematicFlash = 0.4;
          game.cinematicFlashColor = '#ff5500';
          this.spawnShockwave(this.x + this.width / 2, this.y + this.height, '#ff6600');
          this.damageNearbyPlayers(this.x + this.width / 2, this.y + this.height, 340, this.phase === 3 ? 58 : 46, game);
          for (let i = 0; i < 18; i++) {
            const spreadDist = (i - 9) * 32;
            const shockX = this.x + this.width / 2 + spreadDist;
            const shockY = this.y + this.height - 8;
            game.spawnExplosion(shockX, shockY, 38 + Math.random() * 20);
            game.spawnDust(shockX, shockY);
          }
          this.stateTimer = Math.min(this.stateTimer, 0.25);
        }
        if (this.onGround && this.stateTimer <= 0) {
          this.leapCooldown = this.phase === 3 ? 3.2 : 4.5;
          this.attackCooldown = this.phase === 3 ? 0.65 : 1.0;
          this.transition('IDLE');
        }
        break;

      case 'CLIMB_UP': {
        this.onGround = false;
        const wallTargetX = this.buildingX + (this.facing === 1 ? -this.width * 0.35 : this.buildingW - this.width * 0.65);
        this.x += (wallTargetX - this.x) * Math.min(1, dt * 8);
        this.vx = 0;
        this.vy = -4.2;
        const topY = this.groundY - 250;
        if (Math.random() < 0.35) {
          game.spawnDust(this.x + this.width / 2, this.y + this.height * 0.6);
        }
        if (this.y <= topY || this.stateTimer <= 0) {
          this.y = topY;
          this.vy = 0;
          this.diveTargetX = targetP.x + targetP.width / 2;
          this.facing = (this.diveTargetX >= this.x + this.width / 2) ? 1 : -1;
          this.targetFacing = this.facing;
          audio.playKongRoar();
          game.triggerScreenShake(14, 0.5);
          game.addFloatingText(this.x + this.width / 2, this.y - 25, '🏙️ KONG NO TOPO DO PRÉDIO! CUIDADO! 🏙️', '#ff3300', 17);
          this.transition('CLIMB_HANG');
        }
        break;
      }

      case 'CLIMB_HANG': {
        this.onGround = false;
        this.vx = 0;
        this.vy = 0;
        this.diveTargetX = targetP.x + targetP.width / 2;
        this.facing = (this.diveTargetX >= this.x + this.width / 2) ? 1 : -1;
        this.targetFacing = this.facing;
        if (this.stateTimer <= 0) {
          this.onGround = false;
          this.leapDamaged = false;
          const dx = this.diveTargetX - (this.x + this.width / 2);
          const airTime = 0.92;
          this.vx = dx / (airTime * 60);
          this.vy = -9.5;
          audio.playKongRoar();
          this.transition('BUILDING_DIVE');
        }
        break;
      }

      case 'BUILDING_DIVE':
        if (this.onGround && !this.leapDamaged) {
          this.leapDamaged = true;
          this.vx = 0;
          audio.playKongSlam();
          game.triggerScreenShake(32, 0.9);
          game.cinematicFlash = 0.55;
          game.cinematicFlashColor = '#ff2200';
          this.spawnShockwave(this.x + this.width / 2, this.y + this.height, '#ff2200');
          this.damageHalfLifePlayers(this.x + this.width / 2, this.y + this.height, 220, game);
          for (let i = 0; i < 24; i++) {
            const spreadDist = (i - 12) * 28;
            const shockX = this.x + this.width / 2 + spreadDist;
            const shockY = this.y + this.height - 8;
            game.spawnExplosion(shockX, shockY, 48 + Math.random() * 24);
            game.spawnDust(shockX, shockY);
          }
          this.stateTimer = Math.min(this.stateTimer, 0.45);
        }
        if (this.onGround && this.stateTimer <= 0) {
          this.buildingClimbCooldown = this.phase === 3 ? 11.0 : 15.0;
          this.attackCooldown = 1.1;
          this.transition('IDLE');
        }
        break;

      case 'GROUND_SLAM':
        if (this.stateTimer > 0.7) {
          this.bodyBob = -18 + (1.4 - this.stateTimer) * 28;
        } else if (this.stateTimer > 0) {
          this.bodyBob = 0;
        } else {

          audio.playKongSlam();
          game.triggerScreenShake(26, 0.7);
          game.cinematicFlash = 0.45;
          game.cinematicFlashColor = '#ff6600';
          this.damageNearbyPlayers(this.x + this.width / 2, this.y + this.height, 380, this.phase === 3 ? 60 : 48, game);
          

          for (let i = 0; i < 22; i++) {
            const spreadDist = (i - 11) * 32;
            const shockX = this.x + this.width / 2 + spreadDist;
            const shockY = this.y + this.height - 10;
            game.spawnExplosion(shockX, shockY, 40 + Math.random() * 25);
            game.spawnDust(shockX, shockY);
          }
          
          this.attackCooldown = 1.8;
          this.transition('IDLE');
        }
        break;

      case 'THROW_BOULDER':
        this.vx = 0;
        
        if (!this.hasThrown && this.stateTimer <= 0.45 && this.stateTimer > 0.35) {
          this.hasThrown = true;
          const throwX = this.x + (this.facing === 1 ? this.width + 25 : -25);
          const throwY = this.y + this.height * 0.35;
          const count = this.phase >= 2 ? 2 : 1;
          for (let b = 0; b < count; b++) {
            const throwAngle = -0.52 - b * 0.18;
            const throwSpeed = Math.min(18, 13 + absDist / 55) + b * 2.2;
            game.projectiles.push({
              x: throwX,
              y: throwY,
              vx: Math.cos(throwAngle) * throwSpeed * this.facing,
              vy: Math.sin(throwAngle) * throwSpeed,
              width: 42,
              height: 42,
              damage: this.phase === 3 ? 55 : 45,
              type: 'boulder',
              isPlayer: false,
              life: 4.0,
              rotation: 0,
              rotationSpeed: (this.facing) * (6 + b * 2),
              gravity: 0.55,
              update: function(dt, g) {
                this.vy += this.gravity * dt * 60;
                this.x += this.vx * dt * 60;
                this.y += this.vy * dt * 60;
                this.rotation += this.rotationSpeed * dt;
                this.life -= dt;
                
                if (this.y >= g.canvas.height - 80) {
                  g.spawnExplosion(this.x, this.y, 65);
                  audio.playExplosion(true);
                  g.triggerScreenShake(10, 0.3);
                  return false;
                }
                return this.life > 0;
              }
            });
          }
          
          audio.playKongThrow();
          this.boulderCooldown = this.phase === 3 ? 2.5 : 3.5;
        }
        
        if (this.stateTimer <= 0) {
          this.attackCooldown = 1.0;
          this.transition('IDLE');
        }
        break;

      case 'THROW_CAR':
        this.vx = 0;
        
        if (!this.hasThrown && this.stateTimer <= 0.55 && this.stateTimer > 0.45) {
          this.hasThrown = true;
          const throwX = this.x + (this.facing === 1 ? this.width + 30 : -30);
          const throwY = this.y + this.height * 0.4;
          const throwAngle = -0.45 - Math.random() * 0.25;
          const throwSpeed = 16;
          
          game.projectiles.push({
            x: throwX,
            y: throwY,
            vx: Math.cos(throwAngle) * throwSpeed * this.facing,
            vy: Math.sin(throwAngle) * throwSpeed,
            width: 54,
            height: 30,
            damage: this.phase === 3 ? 65 : 52,
            type: 'car',
            isPlayer: false,
            life: 5.0,
            rotation: 0,
            rotationSpeed: (Math.random() - 0.5) * 9,
            gravity: 0.5,
            update: function(dt, g) {
              this.vy += this.gravity * dt * 60;
              this.x += this.vx * dt * 60;
              this.y += this.vy * dt * 60;
              this.rotation += this.rotationSpeed * dt;
              this.life -= dt;
              
              if (this.y >= g.canvas.height - 90) {
                g.spawnExplosion(this.x, this.y, 60);
                audio.playExplosion(true);
                g.triggerScreenShake(11, 0.35);
                return false;
              }
              return this.life > 0;
            }
          });
          
          audio.playKongThrow();
          this.carThrowCooldown = 4.5;
        }
        
        if (this.stateTimer <= 0) {
          this.attackCooldown = 1.0;
          this.transition('IDLE');
        }
        break;

      case 'HURT':
        this.vx = this.facing * -2;
        if (this.stateTimer <= 0) {
          this.transition('IDLE');
        }
        break;
    }


    if (this.facing !== this.targetFacing) {
      this.turnTimer += dt;
      if (this.turnTimer >= 0.25) {
        this.facing = this.targetFacing;
        this.turnTimer = 0;
      }
    }


    this.x += this.vx * dt * 60;
    this.x = Math.max(this.minArenaX, Math.min(this.maxArenaX - this.width, this.x));
    if (!this.onGround && this.state !== 'CLIMB_UP' && this.state !== 'CLIMB_HANG') {
      this.vy += this.gravity * dt * 60;
      this.y += this.vy * dt * 60;
      if (this.y >= this.groundY) {
        this.y = this.groundY;
        this.vy = 0;
        this.onGround = true;
      }
    } else if (this.state === 'CLIMB_UP') {
      this.y += this.vy * dt * 60;
    } else if (this.state !== 'CLIMB_HANG') {
      this.y = this.groundY;
    }
  }

  spawnShockwave(x, y, color = '#ff5500') {
    if (!this.shockwaves) this.shockwaves = [];
    this.shockwaves.push({ x, y, radius: 30, speed: 520, life: 0.65, maxLife: 0.65, color });
  }

  startBuildingClimb(targetP, game) {
    if (game && game.isBossRush) {
      const goRight = (this.x + this.width / 2) >= 480;
      this.buildingX = goRight ? 745 : 28;
      this.facing = goRight ? 1 : -1;
    } else {
      const goRight = (this.x + this.width / 2) >= 6150;
      this.buildingX = goRight ? 6840 : 5320;
      this.facing = goRight ? 1 : -1;
    }
    this.targetFacing = this.facing;
    this.onGround = false;
    this.vy = -4.2;
    this.diveTargetX = targetP ? (targetP.x + targetP.width / 2) : (this.x + this.width / 2);
    audio.playKongRoar();
    if (game && game.addFloatingText) {
      game.addFloatingText(this.x + this.width / 2, this.y - 25, '🦍 KONG ESTÁ ESCALANDO O PRÉDIO! 🦍', '#ffaa00', 16);
    }
    this.transition('CLIMB_UP');
  }

  damageHalfLifePlayers(x, y, radius, game) {
    game.players.forEach(player => {
      if (player.isDead || player.isInvulnerable) return;
      const target = player.inSlug && player.slugRef ? player.slugRef : player;
      const cx = target.x + target.width / 2;
      const cy = target.y + target.height / 2;
      if (Math.hypot(cx - x, cy - y) <= radius) {
        const halfLife = Math.max(1, Math.round((player.maxHp || 100) * 0.5));
        player.takeDamage(player.inSlug ? 100 : halfLife, game);
        game.spawnDust(cx, target.y + target.height);
        if (game.addFloatingText) {
          game.addFloatingText(cx, target.y - 20, '💥 -50% VIDA! 💥', '#ff2200', 16);
        }
      }
    });
  }

  startSeismicLeap(distToTarget, game) {
    this.facing = distToTarget >= 0 ? 1 : -1;
    this.targetFacing = this.facing;
    this.onGround = false;
    this.leapDamaged = false;
    const clampedDist = Math.min(480, Math.max(140, Math.abs(distToTarget)));
    this.vx = this.facing * (clampedDist / 54);
    this.vy = -16.5;
    audio.playKongRoar();
    if (game && game.spawnDust) {
      game.spawnDust(this.x + this.width / 2, this.y + this.height);
    }
    this.transition('SEISMIC_LEAP');
  }

  transition(newState) {
    this.state = newState;
    this.stateTimer = this.getStateDuration(newState);
    this.hasThrown = false;
  }

  getStateDuration(state) {
    switch (state) {
      case 'INTRO_ROAR': return 2.5;
      case 'WALK': return 2.4;
      case 'RUN': return 1.9;
      case 'ROAR_TAUNT': return 1.7;
      case 'CHEST_POUND': return 1.6;
      case 'PUNCH_COMBO': return 1.7;
      case 'GROUND_SLAM': return 1.4;
      case 'SEISMIC_LEAP': return 1.8;
      case 'CLIMB_UP': return 1.6;
      case 'CLIMB_HANG': return 1.1;
      case 'BUILDING_DIVE': return 2.2;
      case 'THROW_BOULDER': return 1.1;
      case 'THROW_CAR': return 1.0;
      case 'HURT': return 0.35;
      case 'DYING': return 1.4;
      default: return 1.0;
    }
  }

  damageNearbyPlayers(x, y, radius, damage, game) {
    const titanDamage = Math.round(damage * (this.phase === 3 ? 1.28 : 1.15));
    game.players.forEach(player => {
      if (player.isDead || player.isInvulnerable) return;
      const target = player.inSlug && player.slugRef ? player.slugRef : player;
      const cx = target.x + target.width / 2;
      const cy = target.y + target.height / 2;
      if (Math.hypot(cx - x, cy - y) <= radius) {
        player.takeDamage(titanDamage, game);
        game.spawnDust(cx, target.y + target.height);
      }
    });
  }

  enterPhase(phase, game) {
    this.phase = phase;
    this.speed = phase === 3 ? 4.5 : 3.6;
    this.runSpeed = phase === 3 ? 7.8 : 6.6;
    this.isBerserker = phase === 3;
    this.attackCooldown = 0.4;
    if (phase >= 2) {
      this.climbPending = true;
    }
    game.triggerScreenShake(phase === 3 ? 24 : 14, 0.6);
    audio.playKongRoar();
    const label = phase === 3 ? '🦍 APOCALIPSE PRIMORDIAL! 🦍' : '💥 KONG ENFURECIDO! 💥';
    game.addFloatingText(this.x + this.width / 2, this.y - 50, label, phase === 3 ? '#ff0000' : '#ff5500', 19);
  }

  takeDamage(amount, arg2, arg3) {
    if (this.isDead) return;
    const game = resolveGameInstance(arg2, arg3);
    const effectiveDamage = computeBossEffectiveDamage(amount, 300, 0.4, 0.8, game);
    this.hp -= effectiveDamage;
    this.flashTimer = 0.08;
    if (game && typeof game.registerComboHit === 'function') game.registerComboHit();
    this.recoilX += (this.facing === -1 ? 3 : -3);

    if (game && game.spawnSpark) {
      game.spawnSpark(this.x + Math.random() * this.width, this.y + Math.random() * this.height);
    }

    if (amount > 50 && Math.random() < 0.25) {
      audio.playKongPunch();
      if (this.state === 'IDLE' || this.state === 'WALK') {
        this.transition('HURT');
      }
    }

    if (this.hp <= 0) {
      this.die(game);
    }
  }

  die(game) {
    if (this.isDead && this.state === 'DYING') return;
    this.isDead = true;
    this.state = 'DYING';
    this.hp = 0;

    const g = game || window.game || window.gameEngine;
    if (g && typeof g.triggerHitStop === 'function') g.triggerHitStop(0.045);
    awardCombatPoints(g, 150000, this.x + this.width / 2, this.y - 45, '👑 KING KONG DERROTADO!', '#ffaa00', 22);
    audio.playKongRoar();

    for (let i = 0; i < 20; i++) {
      if (g && typeof g.scheduleGameTask === 'function') {
        g.scheduleGameTask(i * 0.11, () => {
          const ex = this.x + Math.random() * this.width;
          const ey = this.y + Math.random() * this.height;
          g.spawnExplosion(ex, ey, 85 + Math.random() * 65);
          audio.playExplosion(true);
          g.triggerScreenShake(16, 0.4);
        });
      }
    }

    if (g && g.completeKongBattle) {
      g.completeKongBattle(this);
    }
  }
}




class SlugVehicle {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 72;
    this.height = 48;
    this.vx = 0;
    this.vy = 0;
    this.speed = 4.8;
    this.jumpForce = -9.5;
    this.gravity = 0.48;
    this.onGround = false;
    this.facing = 1;
    this.isOccupied = false;
    this.hp = 300;
    this.maxHp = 300;
    this.cannons = 10;
    this.cannonAngle = 0;
    this.shootCooldown = 0;
    this.invulnerableTimer = 0;
  }

  update(dt, input, game) {
    if (this.destroyed) return;
    if (this.shootCooldown > 0) this.shootCooldown -= dt;
    if (this.invulnerableTimer > 0) this.invulnerableTimer = Math.max(0, this.invulnerableTimer - dt);

    if (this.isOccupied) {
      const isP2 = this.driverPlayerIndex === 1;
      const moveLeft = isP2 ? input.isDown('p2_left') : input.isDown('left');
      const moveRight = isP2 ? input.isDown('p2_right') : input.isDown('right');
      const lookUp = isP2 ? input.isDown('p2_up') : input.isDown('up');
      const lookDown = isP2 ? input.isDown('p2_down') : input.isDown('down');
      const jumpPressed = isP2 ? input.isPressed('p2_jump') : input.isPressed('jump');
      const shootDown = isP2 ? input.isDown('p2_shoot') : input.isDown('shoot');
      const bombPressed = isP2 ? input.isPressed('p2_bomb') : input.isPressed('bomb');
      const enterPressed = isP2 ? input.isPressed('p2_enter') : input.isPressed('enter');


      if (moveLeft && !moveRight) {
        this.vx = -this.speed;
        this.facing = -1;
      } else if (moveRight && !moveLeft) {
        this.vx = this.speed;
        this.facing = 1;
      } else {
        this.vx = 0;
      }


      if (jumpPressed && this.onGround) {
        this.vy = this.jumpForce;
        this.onGround = false;
        audio.playJump();
        game.spawnDust(this.x + this.width / 2, this.y + this.height);
      }


      this.cannonAngle = lookUp ? -0.4 : (lookDown ? 0.3 : 0);


      if (shootDown && this.shootCooldown <= 0) {
        this.shootCooldown = 0.07;
        audio.playShootHMG();
        const sx = this.x + (this.facing === 1 ? this.width + 8 : -8);
        const sy = this.y + 16;
        game.projectiles.push(new Projectile(sx, sy, this.facing * 18, (Math.random() - 0.5) * 1.5, 'bullet', 26, true, 5));
        game.spawnCasing(this.x + this.width / 2, this.y + 10, -this.facing);
        game.triggerScreenShake(2, 0.05);
      }


      if (bombPressed && this.cannons > 0) {
        this.cannons--;
        audio.playSlugCannon();
        const sx = this.x + (this.facing === 1 ? this.width + 12 : -12);
        const sy = this.y + 12;
        game.projectiles.push(new Projectile(sx, sy, this.facing * 15, -1, 'slug_cannon', 220, true, 12, 1.5));
        game.triggerScreenShake(7, 0.2);
        game.addFloatingText(this.x + 20, this.y - 15, 'CANNON!', '#ff7700');
      }


      if (enterPressed) {
        const driver = (game.players && game.players[this.driverPlayerIndex || 0]) || game.player;
        if (driver) driver.tryEnterSlug(game);
      }
    } else {
      this.vx = 0;
    }


    this.vy += this.gravity;
    if (this.vy > 14) this.vy = 14;

    this.x += this.vx;
    const maxMapW = game.isBossRush
      ? ((game.canvas && game.canvas.width) ? game.canvas.width : 960)
      : ((game.map && game.map.width) ? game.map.width : 7200);
    if (this.x < 8) {
      this.x = 8;
      if (this.vx < 0) this.vx = 0;
    } else if (this.x > maxMapW - this.width - 8) {
      this.x = maxMapW - this.width - 8;
      if (this.vx > 0) this.vx = 0;
    }
    game.resolveHorizontalCollision(this);

    this.y += this.vy;
    this.onGround = false;
    game.resolveVerticalCollision(this);
  }

  takeDamage(amount, arg2, arg3) {
    const game = resolveGameInstance(arg2, arg3);
    if (!game || this.destroyed || this.invulnerableTimer > 0) return;
    this.invulnerableTimer = 0.45;
    this.hp -= amount;
    game.triggerScreenShake(5, 0.15);
    game.spawnSpark(this.x + Math.random() * this.width, this.y + Math.random() * this.height);

    if (this.hp <= 0) {

      game.spawnExplosion(this.x + this.width / 2, this.y + this.height / 2, 50);
      audio.playExplosion(true);
      if (this.isOccupied) {
        const driver = (game.players && game.players[this.driverPlayerIndex || 0]) || game.player;
        if (driver) {
          driver.inSlug = false;
          driver.slugRef = null;
          driver.isInvulnerable = true;
          driver.invulnerableTimer = 1.5;
          driver.y = this.y - 40;
          driver.vy = -8;
        }
      }
      this.isOccupied = false;
      this.hp = 0;
      this.destroyed = true;
    }
  }
}




class POW {
  constructor(x, y, rewardType = 'HMG') {
    this.x = x;
    this.y = y;
    this.width = 26;
    this.height = 42;
    this.rescued = false;
    this.saluteTimer = 0;
    this.rewardType = rewardType;
    this.facing = 1;
    this.vy = 0;
    this.onGround = false;
  }

  update(dt, player, game) {
    if (!this.rescued) {

      const dist = Math.hypot((player.x + player.width / 2) - (this.x + this.width / 2), (player.y + player.height / 2) - (this.y + this.height / 2));
      if (dist < 40) {
        this.free(game);
      }
    } else {
      if (this.saluteTimer > 0) {
        this.saluteTimer -= dt;
        if (this.saluteTimer <= 0) {

          game.pickups.push(new Pickup(this.x + 10, this.y + 10, this.rewardType));
        }
      } else {

        this.x -= 3.5;
        if (this.x < -80 || (game.camera && this.x < game.camera.x - 180)) {
          this.done = true;
          return;
        }
      }
    }


    this.vy += 0.48;
    this.y += this.vy;
    game.resolveVerticalCollision(this);
  }

  free(game) {
    if (this.rescued) return;
    this.rescued = true;
    this.saluteTimer = 1.4;
    audio.announce("THANK YOU");
    audio.playItemPickup();
    game.player.score += 1000;
    game.addFloatingText(this.x, this.y - 15, '+1000 RESCUED!', '#ffee00', 12);
  }
}




class Projectile {
  constructor(x, y, vx, vy, type = 'bullet', damage = 20, isPlayer = true, radius = 4, life = 2.0, isHoming = false, hasGravity = false) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.type = type;
    this.damage = damage;
    this.isPlayer = isPlayer;
    this.radius = radius;
    this.life = life;
    this.isHoming = isHoming;
    this.hasGravity = hasGravity;
    this.rotation = 0;
  }

  update(dt, game) {
    this.life -= dt;
    if (this.life <= 0) return false;


    if (this.hasGravity) {
      this.vy += 0.45;
      this.rotation += 0.2;
      this.x += this.vx;
      this.y += this.vy;


      game.map.platforms.forEach(plat => {
        if (this.x > plat.x && this.x < plat.x + plat.width && this.y > plat.y && this.y < plat.y + plat.height) {
          this.y = plat.y - 2;
          this.vy = -this.vy * 0.45;
          this.vx *= 0.7;
          audio.playJump();
        }
      });

      return true;
    }


    if (this.isHoming) {
      const target = this.isPlayer ? game.getClosestEnemy(this.x, this.y) : game.getClosestPlayer(this.x, this.y);
      if (target) {
        const tx = target.x + target.width / 2;
        const ty = target.y + target.height / 2;
        const targetAngle = Math.atan2(ty - this.y, tx - this.x);
        const currentAngle = Math.atan2(this.vy, this.vx);
        let diff = targetAngle - currentAngle;
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;

        const turnSpeed = 0.08;
        const newAngle = currentAngle + Math.sign(diff) * Math.min(Math.abs(diff), turnSpeed);
        const currentSpeed = Math.hypot(this.vx, this.vy);
        this.vx = Math.cos(newAngle) * currentSpeed;
        this.vy = Math.sin(newAngle) * currentSpeed;
      }

      game.spawnSmoke(this.x, this.y, 4);
    }

    this.x += this.vx;
    this.y += this.vy;
    return true;
  }
}




class Pickup {
  constructor(x, y, type = 'HMG') {
    this.x = x;
    this.y = y;
    this.type = type;
    this.width = 28;
    this.height = 28;

    switch (type) {
      case 'BOW': this.icon = '🏹'; this.color = '#00d9ff'; this.ammo = 120; break;
      case 'AXE': this.icon = '🪓'; this.color = '#ffd700'; this.ammo = 80; break;
      case 'HMG': this.icon = 'H'; this.color = '#ff9900'; this.ammo = 150; break;
      case 'SHOTGUN': this.icon = 'S'; this.color = '#38bdf8'; this.ammo = 30; break;
      case 'ROCKET': this.icon = 'R'; this.color = '#ef4444'; this.ammo = 25; break;
      case 'FLAME': this.icon = 'F'; this.color = '#f97316'; this.ammo = 80; break;
      case 'LASER': this.icon = 'L'; this.color = '#00ffff'; this.ammo = 100; break;
      case 'BOMB': this.icon = 'B'; this.color = '#e11d48'; this.ammo = 10; break;
      default: this.icon = '★'; this.color = '#ffd700'; this.ammo = 0; break;
    }
  }
}


class VenomBoss {
  constructor(x, y) {
    this.isBoss = true;
    this.isVenom = true;
    this.type = 'COCO_RALADO';
    this.x = x;
    this.y = y;
    this.width = 128;
    this.height = 148;
    this.vx = 0;
    this.vy = 0;
    this.facing = -1;
    this.hp = 18500;
    this.maxHp = 18500;
    this.phase = 1;
    this.phaseLabels = ['COCO FRESCO FEROZ', 'CHUVA DE COCO RALADO', 'COCO PODRE DECOMPOSTO'];
    this.state = 'IDLE';
    this.stateTimer = 0.9;
    this.animTime = 0;
    this.flashTimer = 0;
    this.onGround = false;
    this.isDead = false;
    this.deathTimer = 0;
  }

  takeDamage(amount, arg2, arg3) {
    if (this.isDead) return;
    const game = resolveGameInstance(arg2, arg3);
    if (!game) return;
    const effective = computeBossEffectiveDamage(amount, 390, 0.62, 0.88, game);
    this.hp -= effective;
    this.flashTimer = 0.12;
    if (typeof game.registerComboHit === 'function') game.registerComboHit();
    audio.playHit();
    if (this.hp <= this.maxHp * 0.65 && this.phase === 1) {
      this.phase = 2;
      audio.playVenomRoar();
      game.triggerScreenShake(12, 0.35);
      if (typeof game.triggerHitStop === 'function') game.triggerHitStop(0.035);
      game.addFloatingText(this.x, this.y - 30, '🥥 COCO RALADO: MORDIDA SELVAGEM! 🥥', '#fbbf24', 15);
      if (game.enemies) {
        const b1 = new Enemy(this.x - 140, this.y + 40, 'beast', 'symbiote_city');
        b1.isSummon = true;
        game.enemies.push(b1);
      }
    } else if (this.hp <= this.maxHp * 0.3 && this.phase === 2) {
      this.phase = 3;
      audio.playVenomRoar();
      game.triggerScreenShake(16, 0.45);
      if (typeof game.triggerHitStop === 'function') game.triggerHitStop(0.04);
      game.addFloatingText(this.x, this.y - 30, '☣️ COCO PODRE ENFERRUJADO! ☣️', '#84cc16', 16);
      if (game.enemies) {
        const b1 = new Enemy(this.x - 160, this.y + 40, 'beast', 'symbiote_city');
        const b2 = new Enemy(this.x + 140, this.y + 40, 'beast', 'symbiote_city');
        b1.isSummon = true; b2.isSummon = true;
        game.enemies.push(b1, b2);
      }
    }
    if (this.hp <= 0) {
      this.hp = 0;
      this.isDead = true;
      this.state = 'DEAD';
      this.deathTimer = 2.0;
      audio.playExplosion(true);
      audio.playVenomRoar();
      game.triggerScreenShake(18, 0.6);
      if (typeof game.triggerHitStop === 'function') game.triggerHitStop(0.045);
      game.spawnExplosion(this.x + this.width / 2, this.y + this.height / 2, 90);
      awardCombatPoints(game, 8000, this.x, this.y - 40, '🥥 COCO RALADO DERROTADO!', '#fde047', 17);
      if (game.completeVenomBattle) game.completeVenomBattle(this);
    }
  }

  update(dt, player, game) {
    this.animTime += dt;
    if (this.flashTimer > 0) this.flashTimer -= dt;
    if (this.isDead) {
      this.deathTimer -= dt;
      return;
    }

    const pcx = player.x + player.width / 2;
    const bcx = this.x + this.width / 2;
    this.facing = pcx < bcx ? -1 : 1;

    this.stateTimer -= dt;
    if (this.state === 'IDLE' || this.state === 'WALK') {
      const dist = Math.abs(pcx - bcx);
      if (dist > 220) {
        this.state = 'WALK';
        this.vx = this.facing * (3.0 + this.phase * 0.6);
      } else {
        this.vx *= 0.8;
      }
      if (this.stateTimer <= 0) {
        const roll = Math.random();
        if (roll < 0.36) {
          this.state = 'SLASH_DASH';
          this.stateTimer = 0.65;
          this.vx = this.facing * (10.5 + this.phase * 1.4);
          audio.playVenomRoar();
        } else if (roll < 0.72) {
          this.state = 'TENDRIL_BARRAGE';
          this.stateTimer = 0.8;
          this.vx = 0;
          const count = 2 + this.phase;
          for (let i = 0; i < count; i++) {
            const spread = (i - (count - 1) / 2) * 0.16;
            const ang = (this.facing === 1 ? 0 : Math.PI) + spread;
            game.projectiles.push(new Projectile(bcx + this.facing * 40, this.y + 52, Math.cos(ang) * 9.5, Math.sin(ang) * 9.5, 'venom_tendril', 26 + this.phase * 3, false, 9, 2.2));
          }
          audio.playSwordSlash(1);
        } else {
          this.state = 'LEAP';
          this.stateTimer = 1.1;
          this.vy = -13.5;
          this.vx = this.facing * 7.2;
          this.onGround = false;
          audio.playJump();
        }
      }
    } else if (this.state === 'SLASH_DASH') {
      if (this.stateTimer <= 0) {
        this.state = 'IDLE';
        this.stateTimer = Math.max(0.55, 1.1 - this.phase * 0.18);
        this.vx = 0;
      }
    } else if (this.state === 'TENDRIL_BARRAGE') {
      if (this.stateTimer <= 0) {
        this.state = 'IDLE';
        this.stateTimer = Math.max(0.5, 1.0 - this.phase * 0.15);
      }
    } else if (this.state === 'LEAP') {
      if (this.onGround && this.vy >= 0 && this.stateTimer < 0.9) {
        game.triggerScreenShake(12, 0.3);
        audio.playExplosion(false);
        game.spawnExplosion(bcx, this.y + this.height, 55);
        game.projectiles.push(new Projectile(bcx - 20, this.y + this.height - 18, -8, 0, 'venom_tendril', 28 + this.phase * 3, false, 10, 1.4));
        game.projectiles.push(new Projectile(bcx + 20, this.y + this.height - 18, 8, 0, 'venom_tendril', 28 + this.phase * 3, false, 10, 1.4));
        this.state = 'IDLE';
        this.stateTimer = 0.8;
        this.vx = 0;
      }
    }

    this.vy += 0.55;
    if (this.vy > 15) this.vy = 15;
    this.x += this.vx;
    this.y += this.vy;
    this.onGround = false;
    const groundY = game.canvas.height - 80;
    if (this.y + this.height >= groundY) {
      this.y = groundY - this.height;
      this.vy = 0;
      this.onGround = true;
    }
    this.x = Math.max(this.minArenaX ?? 1500, Math.min(this.maxArenaX ?? 2320, this.x));

    game.players.forEach(p => {
      if (!p.isDead && Math.hypot((p.x + p.width / 2) - bcx, (p.y + p.height / 2) - (this.y + this.height / 2)) < 68) {
        p.takeDamage(26 + this.phase * 3, game);
      }
    });
    if (game.students) {
      game.students.forEach(st => {
        if (!st.isDead && Math.hypot((st.x + st.width / 2) - bcx, (st.y + st.height / 2) - (this.y + this.height / 2)) < 64) {
          st.takeHit(game);
        }
      });
    }
  }
}


class DoctorDoomBoss {
  constructor(x, y) {
    this.isBoss = true;
    this.isDoctorDoom = true;
    this.type = 'DOOM';
    this.x = x;
    this.y = y;
    this.width = 42;
    this.height = 60;
    this.vx = 0;
    this.vy = 0;
    this.facing = -1;
    this.hp = 23000;
    this.maxHp = 23000;
    this.phase = 1;
    this.phaseLabels = ['SOBERANO DE LATVÉRIA', 'FÚRIA ARCANA', 'PODER ABSOLUTO DE DOOM'];
    this.state = 'WALK';
    this.stateTimer = 0.95;
    this.shieldTimer = 0;
    this.hurtTimer = 0;
    this.deathElapsed = 0;
    this.beamFired = false;
    this.animTime = 0;
    this.flashTimer = 0;
    this.summonCooldown = 4.0;
    this.baseY = y;
    this.isDead = false;
  }

  takeDamage(amount, arg2, arg3) {
    if (this.isDead) return;
    const game = resolveGameInstance(arg2, arg3);
    if (!game) return;
    const mitigated = computeBossEffectiveDamage(amount, 390, 0.64, 0.90, game);
    const actual = this.shieldTimer > 0 ? Math.round(mitigated * 0.35) : mitigated;
    this.hp -= actual;
    this.flashTimer = 0.1;
    if (typeof game.registerComboHit === 'function') game.registerComboHit();
    if (amount >= 140 && this.shieldTimer <= 0 && this.state !== 'DIVE') {
      this.hurtTimer = 0.18;
    }
    audio.playHit();
    if (this.shieldTimer > 0) {
      game.addFloatingText(this.x + 10, this.y - 12, '🛡️ ESCUDO ARCANO!', '#34d399', 10);
    }
    if (this.hp <= this.maxHp * 0.65 && this.phase === 1) {
      this.phase = 2;
      this.shieldTimer = 2.0;
      audio.playDoomBlast();
      game.triggerScreenShake(14, 0.4);
      if (typeof game.triggerHitStop === 'function') game.triggerHitStop(0.035);
      game.addFloatingText(this.x - 20, this.y - 28, '⚡ DOOM: FÚRIA ARCANA DE LATVÉRIA! ⚡', '#34d399', 15);
      if (game.enemies) {
        const d1 = new Enemy(this.x - 120, this.y - 80, 'drone', 'latveria');
        const s1 = new Enemy(this.x + 90, this.y, 'shield', 'latveria');
        d1.isSummon = true; s1.isSummon = true;
        game.enemies.push(d1, s1);
      }
    } else if (this.hp <= this.maxHp * 0.32 && this.phase === 2) {
      this.phase = 3;
      this.shieldTimer = 3.0;
      audio.playDoomBlast();
      game.triggerScreenShake(18, 0.5);
      if (typeof game.triggerHitStop === 'function') game.triggerHitStop(0.04);
      game.addFloatingText(this.x - 20, this.y - 28, '👑 AJOELHEM-SE PERANTE DOOM! 👑', '#22ff66', 16);
      if (game.enemies) {
        const d1 = new Enemy(this.x - 150, this.y - 90, 'drone', 'latveria');
        const d2 = new Enemy(this.x + 120, this.y - 90, 'drone', 'latveria');
        const b1 = new Enemy(this.x - 90, this.y, 'beast', 'latveria');
        d1.isSummon = true; d2.isSummon = true; b1.isSummon = true;
        game.enemies.push(d1, d2, b1);
      }
    }
    if (this.hp <= 0) {
      this.hp = 0;
      this.isDead = true;
      this.state = 'DEAD';
      audio.playExplosion(true);
      audio.playDoomBlast();
      game.triggerScreenShake(20, 0.7);
      if (typeof game.triggerHitStop === 'function') game.triggerHitStop(0.045);
      game.spawnExplosion(this.x + this.width / 2, this.y + this.height / 2, 75);
      awardCombatPoints(game, 65000, this.x - 20, this.y - 34, '⚡ DOCTOR DOOM DERROTADO!', '#34d399', 17);
      if (game.completeDoomBattle) game.completeDoomBattle(this);
    }
  }

  update(dt, player, game) {
    this.animTime += dt;
    if (this.flashTimer > 0) this.flashTimer -= dt;
    if (this.shieldTimer > 0) this.shieldTimer -= dt;
    if (this.hurtTimer > 0) this.hurtTimer -= dt;
    if (this.summonCooldown > 0) this.summonCooldown -= dt;
    if (this.isDead) {
      this.deathElapsed += dt;
      const groundY = game.canvas.height - 80;
      if (this.y + this.height < groundY) {
        this.y = Math.min(groundY - this.height, this.y + 8);
      }
      return;
    }

    const pcx = player.x + player.width / 2;
    const pcy = player.y + player.height / 2;
    const bcx = this.x + this.width / 2;
    const bcy = this.y + this.height / 2;
    const groundY = game.canvas.height - 80;
    this.facing = pcx < bcx ? -1 : 1;

    this.stateTimer -= dt;

    const arenaMinX = this.minArenaX ?? 3920;
    const arenaMaxX = this.maxArenaX ?? 4680;
    const arenaMidX = (arenaMinX + arenaMaxX) * 0.5;
    const arenaSpan = Math.max(240, arenaMaxX - arenaMinX);

    if (this.state === 'WALK' || this.state === 'HOVER' || this.state === 'IDLE') {
      const preferredDist = this.state === 'HOVER' ? 230 : 195;
      const targetX = pcx + (pcx < arenaMidX ? preferredDist : -preferredDist);
      const dx = targetX - bcx;
      const maxSpd = 4.2 + this.phase * 0.65;
      this.vx = Math.sign(dx) * Math.min(maxSpd, Math.abs(dx) * 0.065);
      this.x += this.vx;

      if (this.state === 'HOVER') {
        const hoverY = (groundY - this.height - 72) + Math.sin(this.animTime * 4.2) * 22;
        this.y += (hoverY - this.y) * Math.min(1, dt * 6);
      } else {
        const standY = groundY - this.height;
        this.y += (standY - this.y) * Math.min(1, dt * 8);
        this.state = Math.abs(this.vx) > 0.6 ? 'WALK' : 'IDLE';
      }

      if (this.stateTimer <= 0) {
        const r = Math.random();
        if (r < 0.32) {
          this.state = 'BEAM_CHARGE';
          this.stateTimer = Math.max(0.28, 0.42 - this.phase * 0.04);
          this.beamFired = false;
          this.vx = 0;
          audio.playLaserCharge();
        } else if (r < 0.58) {
          this.state = 'LIGHTNING';
          this.stateTimer = 0.85;
          this.vx = 0;
          audio.playDoomBlast();
          const boltCount = 3 + this.phase;
          for (let i = 0; i < boltCount; i++) {
            const lx = i === 0 ? pcx + (Math.random() - 0.5) * 50 : arenaMinX + Math.random() * arenaSpan;
            game.addLightningBolt(lx, 0, lx, groundY);
            game.spawnExplosion(lx, groundY, 34);
            game.players.forEach(p => {
              if (!p.isDead && Math.abs((p.x + p.width / 2) - lx) < 38) p.takeDamage(30 + this.phase * 4, game);
            });
          }
        } else if (r < 0.76) {
          this.state = 'SHIELD';
          this.shieldTimer = 2.6;
          this.stateTimer = 0.72;
          this.vx = 0;
          if (this.phase >= 2 && Math.abs(pcx - bcx) < 130) {
            game.spawnSpark(bcx, bcy);
            this.x = pcx < arenaMidX ? Math.min(arenaMaxX, pcx + 260) : Math.max(arenaMinX, pcx - 260);
          }
          audio.playDoomBlast();
        } else {
          this.state = 'DIVE';
          this.y = Math.min(this.y, groundY - this.height - 115);
          this.stateTimer = 0.95;
          const diveAng = Math.atan2((groundY - 20) - this.y, pcx - bcx);
          const diveSpd = 12.0 + this.phase * 1.2;
          this.vx = Math.cos(diveAng) * diveSpd;
          this.vy = Math.max(8.5, Math.sin(diveAng) * diveSpd);
          game.addFloatingText(this.x, this.y - 16, '⚡ FOOT DIVE! ⚡', '#22ff66', 12);
          audio.playDoomBlast();
        }
      }
    } else if (this.state === 'BEAM_CHARGE') {
      if (this.stateTimer <= 0) {
        this.state = 'BEAM';
        this.stateTimer = 0.58;
        audio.playDoomBlast();
        const shots = this.phase + 2;
        for (let i = 0; i < shots; i++) {
          const ang = Math.atan2(pcy - bcy, pcx - bcx) + (i - (shots - 1) / 2) * 0.13;
          const spd = 11.5 + this.phase * 0.8;
          game.projectiles.push(new Projectile(bcx + this.facing * 24, bcy - 6, Math.cos(ang) * spd, Math.sin(ang) * spd, 'doom_plasma', 28 + this.phase * 4, false, 8, 2.4));
        }
      }
    } else if (this.state === 'BEAM' || this.state === 'LIGHTNING' || this.state === 'SHIELD') {
      if (this.stateTimer <= 0) {
        this.state = Math.random() < 0.55 ? 'HOVER' : 'WALK';
        this.stateTimer = Math.max(0.52, 1.15 - this.phase * 0.18);
      }
    } else if (this.state === 'DIVE') {
      this.x += this.vx;
      this.y += this.vy;
      if (this.y + this.height >= groundY) {
        this.y = groundY - this.height;
        game.triggerScreenShake(14, 0.32);
        audio.playExplosion(true);
        game.spawnExplosion(bcx, groundY, 54);
        game.projectiles.push(new Projectile(bcx - 18, groundY - 18, -10.5, 0, 'doom_plasma', 30 + this.phase * 4, false, 9, 1.6));
        game.projectiles.push(new Projectile(bcx + 18, groundY - 18, 10.5, 0, 'doom_plasma', 30 + this.phase * 4, false, 9, 1.6));
        this.state = Math.random() < 0.5 ? 'HOVER' : 'WALK';
        this.stateTimer = 0.68;
        this.vx = 0;
        this.vy = 0;
      }
    }

    this.x = Math.max(this.minArenaX ?? 3880, Math.min(this.maxArenaX ?? 4680, this.x));

    game.players.forEach(p => {
      if (!p.isDead && Math.hypot((p.x + p.width / 2) - bcx, (p.y + p.height / 2) - bcy) < 38) {
        p.takeDamage(28 + this.phase * 3, game);
      }
    });
    if (game.students) {
      game.students.forEach(st => {
        if (!st.isDead && Math.hypot((st.x + st.width / 2) - bcx, (st.y + st.height / 2) - bcy) < 36) {
          st.takeHit(game);
        }
      });
    }
  }
}


class AnalfabetusBoss {
  constructor(x, y) {
    this.isBoss = true;
    this.isAnalfabetus = true;
    this.type = 'ANALFABETUS';
    this.x = x;
    this.y = y;
    this.width = 148;
    this.height = 166;
    this.vx = 0;
    this.vy = 0;
    this.facing = -1;
    this.hp = 28500;
    this.maxHp = 28500;
    this.phase = 1;
    this.phaseLabels = ['BORRÃO DE TINTA', 'CHUVA DE RASURAS', 'APAGÃO DO CONHECIMENTO'];
    this.state = 'IDLE';
    this.stateTimer = 0.95;
    this.animTime = 0;
    this.flashTimer = 0;
    this.hurtTimer = 0;
    this.baseY = y;
    this.isDead = false;
  }

  takeDamage(amount, arg2, arg3, arg4) {
    if (this.isDead) return;
    const game = resolveGameInstance(arg2, arg3);
    if (!game) return;
    const fromStudent = (arg3 === true || arg4 === true);
    let finalDmg;
    if (fromStudent) {
      if (game) game._lastHitCrit = false;
      finalDmg = Math.round(amount * 2.6 * ((game && game.isBossRush) ? 1.5 : 1));
    } else {
      finalDmg = computeBossEffectiveDamage(amount, 390, 0.60, 0.88, game);
    }
    this.hp -= finalDmg;
    this.flashTimer = 0.12;
    if (typeof game.registerComboHit === 'function') game.registerComboHit();
    if (fromStudent) {
      this.hurtTimer = 0.25;
      game.addFloatingText(this.x + this.width / 2, this.y - 14, `📚 +CONHECIMENTO! -${finalDmg}`, '#fde047', 13);
    }
    audio.playHit();

    if (this.hp <= this.maxHp * 0.65 && this.phase === 1) {
      this.phase = 2;
      audio.playAnalfabetusGlitch();
      game.triggerScreenShake(15, 0.45);
      if (typeof game.triggerHitStop === 'function') game.triggerHitStop(0.035);
      game.addFloatingText(this.x, this.y - 36, '✒️ ANALFABETUS: CHUVA DE RASURAS! ✒️', '#f43f5e', 16);
      if (game.enemies) {
        const m1 = new Enemy(this.x - 180, this.y + 80, 'beast', 'ruined_library');
        const m2 = new Enemy(this.x + 90, 120, 'drone', 'ruined_library');
        m1.isSummon = true; m2.isSummon = true;
        game.enemies.push(m1, m2);
      }
    } else if (this.hp <= this.maxHp * 0.32 && this.phase === 2) {
      this.phase = 3;
      audio.playAnalfabetusGlitch();
      game.triggerScreenShake(20, 0.6);
      if (typeof game.triggerHitStop === 'function') game.triggerHitStop(0.04);
      game.addFloatingText(this.x, this.y - 36, '❌ APAGÃO DO CONHECIMENTO! USE OS ESTUDANTES! ❌', '#ff2a55', 16);
      if (game.enemies) {
        const m1 = new Enemy(this.x - 200, this.y + 80, 'beast', 'ruined_library');
        const m2 = new Enemy(this.x + 120, this.y + 80, 'beast', 'ruined_library');
        const m3 = new Enemy(this.x - 60, 110, 'drone', 'ruined_library');
        m1.isSummon = true; m2.isSummon = true; m3.isSummon = true;
        game.enemies.push(m1, m2, m3);
      }
    }

    if (this.hp <= 0) {
      this.hp = 0;
      this.isDead = true;
      this.state = 'DEAD';
      audio.playExplosion(true);
      audio.playAnalfabetusGlitch();
      game.triggerScreenShake(26, 0.9);
      if (typeof game.triggerHitStop === 'function') game.triggerHitStop(0.045);
      for (let i = 0; i < 6; i++) {
        game.spawnExplosion(this.x + Math.random() * this.width, this.y + Math.random() * this.height, 75);
      }
      awardCombatPoints(game, 180000, this.x, this.y - 45, '📚 A ALFABETIZAÇÃO VENCEU!', '#fde047', 18);
      if (game.completeAnalfabetusBattle) game.completeAnalfabetusBattle(this);
    }
  }

  update(dt, player, game) {
    this.animTime += dt;
    if (this.flashTimer > 0) this.flashTimer -= dt;
    if (this.hurtTimer > 0) this.hurtTimer -= dt;
    if (this.isDead) return;

    const pcx = player.x + player.width / 2;
    const pcy = player.y + player.height / 2;
    const bcx = this.x + this.width / 2;
    const bcy = this.y + this.height / 2;
    this.facing = pcx < bcx ? -1 : 1;

    this.stateTimer -= dt;

    const arenaMinX = this.minArenaX ?? 6300;
    const arenaMaxX = this.maxArenaX ?? 7020;
    const arenaMidX = (arenaMinX + arenaMaxX) * 0.5;
    const arenaSpan = Math.max(240, arenaMaxX - arenaMinX);

    if (this.state === 'IDLE') {
      const targetX = pcx + (pcx < arenaMidX ? 290 : -290);
      this.x += Math.sign(targetX - bcx) * Math.min(3.4 + this.phase * 0.5, Math.abs(targetX - bcx) * 0.04);
      this.y = this.baseY + Math.sin(this.animTime * 2.6) * 34;

      if (this.stateTimer <= 0) {
        const r = Math.random();
        if (r < 0.4) {
          this.state = 'ATTACK';
          this.stateTimer = 0.85;
          audio.playAnalfabetusGlitch();
          const glyphs = ['Я', 'Ǝ', 'Ж', '?', '✗', '4', 'И'];
          const count = 3 + this.phase;
          const baseAng = Math.atan2(pcy - bcy, pcx - bcx);
          for (let i = 0; i < count; i++) {
            const ang = baseAng + (i - (count - 1) / 2) * 0.18;
            const lp = new Projectile(bcx + this.facing * 45, bcy - 10, Math.cos(ang) * 8.8, Math.sin(ang) * 8.8, 'letter_chaos', 28 + this.phase * 4, false, 11, 2.6);
            lp.glyph = glyphs[Math.floor(Math.random() * glyphs.length)];
            game.projectiles.push(lp);
          }
        } else if (r < 0.72) {
          this.state = 'STORM';
          this.stateTimer = 1.05;
          audio.playAnalfabetusGlitch();
          for (let i = 0; i < 3 + this.phase; i++) {
            const ix = arenaMinX + Math.random() * arenaSpan;
            game.projectiles.push(new Projectile(ix, 20, (Math.random() - 0.5) * 2, 7.5 + Math.random() * 2.5, 'ink_blob', 28 + this.phase * 4, false, 10, 2.5));
          }
          const beamAng = Math.atan2(pcy - bcy, pcx - bcx);
          game.projectiles.push(new Projectile(bcx + this.facing * 50, bcy, Math.cos(beamAng) * 12, Math.sin(beamAng) * 12, 'erasure_beam', 36 + this.phase * 4, false, 12, 2.0));
        } else {
          this.state = 'STORM';
          this.stateTimer = 0.75;
          if (this.phase >= 2) {
            game.spawnExplosion(bcx, bcy, 45);
            const rightSpot = Math.max(arenaMinX, arenaMaxX - 140);
            const leftSpot = Math.min(arenaMaxX, arenaMinX + 120);
            this.x = Math.max(arenaMinX, Math.min(arenaMaxX, pcx < arenaMidX ? rightSpot : leftSpot));
            this.y = this.baseY - 20;
            audio.playAnalfabetusGlitch();
            for (let a = 0; a < 8; a++) {
              const ang = (Math.PI * 2 * a) / 8;
              const lp = new Projectile(this.x + this.width / 2, this.y + this.height / 2, Math.cos(ang) * 7.5, Math.sin(ang) * 7.5, 'letter_chaos', 26 + this.phase * 3, false, 10, 2.2);
              lp.glyph = ['✗', '?', 'Я', 'Ǝ'][a % 4];
              game.projectiles.push(lp);
            }
          } else {
            const ang = Math.atan2(pcy - bcy, pcx - bcx);
            game.projectiles.push(new Projectile(bcx, bcy, Math.cos(ang) * 10, Math.sin(ang) * 10, 'ink_blob', 28, false, 12, 2.2));
          }
        }
      }
    } else {
      this.y = this.baseY + Math.sin(this.animTime * 4.0) * 18;
      if (this.stateTimer <= 0) {
        this.state = 'IDLE';
        this.stateTimer = Math.max(0.6, 1.35 - this.phase * 0.22);
      }
    }

    this.x = Math.max(this.minArenaX ?? 6300, Math.min(this.maxArenaX ?? 7020, this.x));

    game.players.forEach(p => {
      if (!p.isDead && Math.hypot((p.x + p.width / 2) - bcx, (p.y + p.height / 2) - bcy) < 74) {
        p.takeDamage(30 + this.phase * 4, game);
      }
    });
    if (game.students) {
      game.students.forEach(st => {
        if (!st.isDead && Math.hypot((st.x + st.width / 2) - bcx, (st.y + st.height / 2) - bcy) < 70) {
          st.takeHit(game);
        }
      });
    }
  }
}

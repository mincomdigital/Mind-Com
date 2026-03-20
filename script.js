(() => {
  const body = document.body;

  const menuToggle = document.querySelector('[data-menu-toggle]');
  const menu = document.querySelector('[data-menu]');
  const internalLinks = document.querySelectorAll('a[href^="#"]');
  const revealItems = document.querySelectorAll('[data-reveal]');
  const navLinks = Array.from(document.querySelectorAll('.nav a[href^="#"]'));
  const sections = Array.from(document.querySelectorAll('section[id]'));

  const closeMenu = () => {
    body.classList.remove('nav-open');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
  };

  if (menuToggle && menu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = body.classList.toggle('nav-open');
      menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', (event) => {
      if (!body.classList.contains('nav-open')) return;
      if (menu.contains(event.target) || menuToggle.contains(event.target)) return;
      closeMenu();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
  }

  internalLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector(hash);
      if (!target) return;

      event.preventDefault();
      const headerHeight = document.querySelector('.site-header')?.offsetHeight ?? 0;
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 10;

      window.scrollTo({
        top: Math.max(top, 0),
        behavior: 'smooth',
      });

      history.replaceState(null, '', hash);
      closeMenu();
    });
  });

  if ('IntersectionObserver' in window && sections.length > 0 && navLinks.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === id);
          });
        });
      },
      {
        threshold: 0.45,
        rootMargin: '-20% 0px -35% 0px',
      },
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  if ('IntersectionObserver' in window && revealItems.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.15,
      },
    );

    revealItems.forEach((item, index) => {
      item.style.transitionDelay = `${Math.min(index * 0.04, 0.24)}s`;
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach((item) => item.classList.add('visible'));
  }

  const gameLaunch = document.querySelector('[data-game-launch]');
  const gameModal = document.querySelector('[data-game-modal]');
  const gameClose = document.querySelector('[data-game-close]');

  if (gameLaunch && gameModal) {
    const gameStep = gameModal.querySelector('[data-game-step]');
    const gameScore = gameModal.querySelector('[data-game-score]');
    const gameProgress = gameModal.querySelector('[data-game-progress]');
    const gameQuestion = gameModal.querySelector('[data-game-question]');
    const gameOptions = gameModal.querySelector('[data-game-options]');
    const gameFeedback = gameModal.querySelector('[data-game-feedback]');
    const gameNext = gameModal.querySelector('[data-game-next]');
    const gameReset = gameModal.querySelector('[data-game-reset]');
    const gameResult = gameModal.querySelector('[data-game-result]');
    const gameResultTitle = gameModal.querySelector('[data-game-result-title]');
    const gameResultText = gameModal.querySelector('[data-game-result-text]');
    const gameCta = gameModal.querySelector('[data-game-cta]');

    const questions = [
      {
        question: 'Ton trafic augmente, mais les demandes stagnent. Quelle est la priorite ?',
        options: [
          { label: 'Revoir le funnel et la proposition de valeur de la landing page', score: 3, note: 'Exact. Trafic sans architecture de conversion = perte directe.' },
          { label: 'Poster plus souvent sur les reseaux', score: 1, note: 'Utile, mais secondaire sans correction du funnel.' },
          { label: 'Changer le logo tout de suite', score: 0, note: 'Le branding aide, mais ne corrige pas un parcours de conversion casse.' },
        ],
      },
      {
        question: 'Quel indicateur doit guider ton acquisition paid en premier ?',
        options: [
          { label: 'ROAS et cout par lead qualifie', score: 3, note: 'Parfait. Tu relies depense media et impact business.' },
          { label: 'Nombre de likes organiques', score: 0, note: 'Les likes ne pilotent pas directement le revenu.' },
          { label: 'Nombre de vues de page', score: 1, note: 'Indicateur utile, mais insuffisant sans qualite des leads.' },
        ],
      },
      {
        question: 'Quand activer l automation commerciale ?',
        options: [
          { label: 'Des que le parcours lead est clair et les messages sont structures', score: 3, note: 'Oui. L automation amplifie un systeme deja solide.' },
          { label: 'Avant d avoir une offre claire', score: 0, note: 'Mauvais ordre: tu automatises du bruit.' },
          { label: 'Uniquement quand tu atteins 1000 leads par mois', score: 1, note: 'Trop tardif. L automation sert aussi a passer des paliers plus vite.' },
        ],
      },
    ];

    const state = {
      index: 0,
      score: 0,
      selectedScore: null,
      hasAnswered: false,
    };

    const openGame = () => {
      body.classList.add('game-open');
      gameModal.setAttribute('aria-hidden', 'false');
    };

    const closeGame = () => {
      body.classList.remove('game-open');
      gameModal.setAttribute('aria-hidden', 'true');
    };

    const renderQuestion = () => {
      const current = questions[state.index];
      if (!current) return;

      state.selectedScore = null;
      state.hasAnswered = false;
      gameFeedback.textContent = '';
      gameFeedback.classList.remove('is-warn');
      gameStep.textContent = `Question ${state.index + 1}/${questions.length}`;
      gameScore.textContent = `Score: ${state.score}`;
      gameProgress.style.width = `${(state.index / questions.length) * 100}%`;
      gameQuestion.textContent = current.question;
      gameOptions.innerHTML = '';
      gameNext.disabled = true;

      current.options.forEach((option) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'game-option';
        button.textContent = option.label;

        button.addEventListener('click', () => {
          if (state.hasAnswered) return;

          state.hasAnswered = true;
          state.selectedScore = option.score;
          state.score += option.score;

          gameOptions.querySelectorAll('button').forEach((item) => item.classList.remove('is-selected'));
          button.classList.add('is-selected');

          gameFeedback.textContent = option.note;
          gameFeedback.classList.toggle('is-warn', option.score < 2);
          gameScore.textContent = `Score: ${state.score}`;
          gameNext.disabled = false;
        });

        gameOptions.appendChild(button);
      });
    };

    const finishGame = () => {
      gameProgress.style.width = '100%';
      gameStep.textContent = 'Challenge termine';
      gameQuestion.textContent = 'Resultat';
      gameOptions.innerHTML = '';
      gameFeedback.textContent = '';
      gameNext.disabled = true;
      gameResult.hidden = false;

      if (state.score >= 8) {
        gameResultTitle.textContent = 'Profil: Scale-Ready';
        gameResultText.textContent = 'Tu as deja les bons reflexes. Un audit Mind\'Com peut accelerer ton execution et verrouiller ta rentabilite.';
      } else if (state.score >= 5) {
        gameResultTitle.textContent = 'Profil: Growth en transition';
        gameResultText.textContent = 'Ta base est bonne, mais des optimisations funnel + automation peuvent debloquer un palier significatif.';
      } else {
        gameResultTitle.textContent = 'Profil: Potentiel eleve, systeme a structurer';
        gameResultText.textContent = 'Ta priorite est de remettre de l ordre entre offre, acquisition et conversion. C est exactement le role de Mind\'Com.';
      }
    };

    const resetGame = () => {
      state.index = 0;
      state.score = 0;
      state.selectedScore = null;
      state.hasAnswered = false;
      gameResult.hidden = true;
      renderQuestion();
    };

    gameNext?.addEventListener('click', () => {
      if (!state.hasAnswered) return;

      state.index += 1;
      if (state.index >= questions.length) {
        finishGame();
        return;
      }

      renderQuestion();
    });

    gameReset?.addEventListener('click', resetGame);
    gameLaunch.addEventListener('click', () => {
      resetGame();
      openGame();
    });

    gameClose?.addEventListener('click', closeGame);
    gameModal.addEventListener('click', (event) => {
      if (event.target === gameModal) closeGame();
    });

    gameCta?.addEventListener('click', () => {
      closeGame();
    });

    if (!sessionStorage.getItem('mindcom_game_seen')) {
      window.setTimeout(() => {
        resetGame();
        openGame();
        sessionStorage.setItem('mindcom_game_seen', '1');
      }, 4500);
    }
  }

  const agentLaunch = document.querySelector('[data-agent-launch]');
  const agentModal = document.querySelector('[data-agent-modal]');
  const agentClose = document.querySelector('[data-agent-close]');

  if (agentLaunch && agentModal) {
    const agentMessages = agentModal.querySelector('[data-agent-messages]');
    const agentForm = agentModal.querySelector('[data-agent-form]');
    const agentInput = agentModal.querySelector('#agent-input');
    const chipButtons = agentModal.querySelectorAll('[data-agent-chip]');
    const endpoint = body.dataset.agentEndpoint || '/api/chatgpt';

    const history = [];

    const openAgent = () => {
      body.classList.add('agent-open');
      agentModal.setAttribute('aria-hidden', 'false');
      setTimeout(() => agentInput?.focus(), 30);
    };

    const closeAgent = () => {
      body.classList.remove('agent-open');
      agentModal.setAttribute('aria-hidden', 'true');
    };

    const appendMessage = (role, text) => {
      const bubble = document.createElement('article');
      bubble.className = `agent-msg ${role}`;
      bubble.textContent = text;
      agentMessages.appendChild(bubble);
      agentMessages.scrollTop = agentMessages.scrollHeight;
      return bubble;
    };

    const fallbackReply = (message) => {
      const input = message.toLowerCase();

      if (input.includes('prix') || input.includes('budget') || input.includes('tarif')) {
        return 'Pour demarrer, Mind\'Com recommande un budget media + execution adapte a votre objectif business. Le plus rapide: audit gratuit puis plan 90 jours chiffre.';
      }
      if (input.includes('audit')) {
        return 'L\'audit gratuit dure 30 minutes: diagnostic acquisition, funnel, messaging, puis roadmap prioritaire pour les 90 prochains jours.';
      }
      if (input.includes('service') || input.includes('offre')) {
        return 'Mind\'Com opere sur 4 leviers: Branding strategique, Web & Conversion, Acquisition Performance et Automation Systeme.';
      }
      if (input.includes('resultat') || input.includes('roas') || input.includes('lead')) {
        return 'Objectif principal: augmenter le volume de leads qualifies et la rentabilite. Les KPI pilotes sont CPL qualifie, taux de conversion et ROAS.';
      }

      return 'Je peux t\'aider sur les offres, les KPI, le budget de depart et la methode Mind\'Com. Pose-moi une question business precise.';
    };

    const parseResponse = (data) => {
      if (!data) return '';
      if (typeof data.reply === 'string') return data.reply;
      if (typeof data.answer === 'string') return data.answer;
      if (typeof data.output_text === 'string') return data.output_text;
      if (Array.isArray(data.choices) && data.choices[0]?.message?.content) return data.choices[0].message.content;
      if (Array.isArray(data.output) && data.output[0]?.content?.[0]?.text) return data.output[0].content[0].text;
      return '';
    };

    const askAgent = async (message) => {
      const payload = {
        model: 'gpt-4.1-mini',
        messages: [
          {
            role: 'system',
            content: 'Tu es l\'agent de Mind\'Com. Reponds en francais, style premium, concis, oriente conversion. Oriente toujours vers action claire.',
          },
          ...history.slice(-8),
          { role: 'user', content: message },
        ],
      };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('agent_endpoint_unavailable');
      }

      const data = await response.json();
      const text = parseResponse(data);
      if (!text) throw new Error('agent_empty_response');
      return text;
    };

    const sendMessage = async (message) => {
      if (!message) return;

      appendMessage('user', message);
      history.push({ role: 'user', content: message });
      const loadingBubble = appendMessage('assistant', 'Analyse en cours...');

      try {
        const reply = await askAgent(message);
        loadingBubble.textContent = reply;
        history.push({ role: 'assistant', content: reply });
      } catch (_error) {
        const reply = fallbackReply(message);
        loadingBubble.textContent = reply;
        history.push({ role: 'assistant', content: reply });
      }
    };

    appendMessage('assistant', 'Je suis l\'agent Mind\'Com. Je peux te guider sur la meilleure offre, les KPI et le plan de croissance adapte a ton business.');

    chipButtons.forEach((chip) => {
      chip.addEventListener('click', () => {
        const message = chip.getAttribute('data-agent-chip') || '';
        sendMessage(message);
      });
    });

    agentForm?.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = (agentInput?.value || '').trim();
      if (!value) return;
      agentInput.value = '';
      sendMessage(value);
    });

    agentLaunch.addEventListener('click', openAgent);
    agentClose?.addEventListener('click', closeAgent);

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeAgent();
      }
    });
  }
})();

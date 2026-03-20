(() => {
  const body = document.body;
  const menuButton = document.querySelector('[data-menu-button]');
  const menu = document.querySelector('[data-menu]');
  const themeToggle = document.querySelector('[data-theme-toggle]');

  const applyTheme = (theme) => {
    const isDay = theme === 'day';
    body.classList.toggle('theme-day', isDay);

    if (themeToggle) {
      themeToggle.textContent = isDay ? 'Mode nuit' : 'Mode jour';
      themeToggle.setAttribute('aria-label', isDay ? 'Activer le mode nuit' : 'Activer le mode jour');
    }
  };

  const storedTheme = localStorage.getItem('mindcom_theme') || 'night';
  applyTheme(storedTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const nextTheme = body.classList.contains('theme-day') ? 'night' : 'day';
      localStorage.setItem('mindcom_theme', nextTheme);
      applyTheme(nextTheme);
    });
  }

  const closeMenu = () => {
    body.classList.remove('nav-open');
    if (menuButton) menuButton.setAttribute('aria-expanded', 'false');
  };

  if (menuButton && menu) {
    menuButton.addEventListener('click', () => {
      const isOpen = body.classList.toggle('nav-open');
      menuButton.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', (event) => {
      if (!body.classList.contains('nav-open')) return;
      if (menu.contains(event.target) || menuButton.contains(event.target)) return;
      closeMenu();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
  }

  const hashLinks = document.querySelectorAll('a[href^="#"]');
  hashLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector(hash);
      if (!target) return;

      event.preventDefault();
      const header = document.querySelector('.site-header');
      const headerHeight = header ? header.getBoundingClientRect().height : 0;
      const offsetTop = target.getBoundingClientRect().top + window.scrollY - headerHeight - 10;

      window.scrollTo({
        top: Math.max(offsetTop, 0),
        behavior: 'smooth',
      });

      history.replaceState(null, '', hash);
    });
  });

  const sections = Array.from(document.querySelectorAll('section[id]'));
  const navAnchors = Array.from(document.querySelectorAll('.nav a[href^="#"]'));

  if (sections.length > 0 && navAnchors.length > 0 && 'IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const currentId = `#${entry.target.id}`;
          navAnchors.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === currentId);
          });
        });
      },
      {
        threshold: 0.38,
        rootMargin: '-15% 0px -35% 0px',
      },
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  const revealNodes = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealNodes.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.16,
        rootMargin: '0px 0px -8% 0px',
      },
    );

    revealNodes.forEach((node, index) => {
      node.style.transitionDelay = `${Math.min(index * 0.04, 0.28)}s`;
      revealObserver.observe(node);
    });
  } else {
    revealNodes.forEach((node) => node.classList.add('visible'));
  }

  const unlockOverlay = document.querySelector('[data-unlock-overlay]');
  if (unlockOverlay) {
    const unlockTitle = unlockOverlay.querySelector('[data-unlock-title]');
    const unlockTip = unlockOverlay.querySelector('[data-unlock-tip]');
    const unlockOptions = unlockOverlay.querySelector('[data-unlock-options]');
    const unlockFeedback = unlockOverlay.querySelector('[data-unlock-feedback]');
    const unlockStep = unlockOverlay.querySelector('[data-unlock-step]');
    const unlockBar = unlockOverlay.querySelector('[data-unlock-bar]');
    const unlockReset = unlockOverlay.querySelector('[data-unlock-reset]');

    const questions = [
      {
        title: 'Quel levier relie le plus vite visibilite et conversion ?',
        tip: 'Pense systeme, pas action isolee.',
        choices: [
          { label: 'Un funnel clair + landing page orientee preuve', correct: true, note: 'Exact: clarte + preuve = conversion plus rapide.' },
          { label: 'Poster chaque jour sans angle strategique', correct: false, note: 'Pas suffisant sans architecture de conversion.' },
          { label: 'Changer de logo toutes les 2 semaines', correct: false, note: 'Le branding seul ne remplace pas le funnel.' },
        ],
      },
      {
        title: 'Quel indicateur valide la rentabilite acquisition ?',
        tip: 'L indicateur doit relier spend et revenu.',
        choices: [
          { label: 'ROAS / CAC vs valeur client', correct: true, note: 'Parfait: c est la lecture business la plus utile.' },
          { label: 'Nombre de likes par publication', correct: false, note: 'Vanity metric: utile pour la portee, pas pour la rentabilite.' },
          { label: 'Nombre total d abonnes uniquement', correct: false, note: 'L audience seule ne prouve pas la performance commerciale.' },
        ],
      },
      {
        title: 'Pourquoi automatiser le nurturing des leads ?',
        tip: 'Regarde le temps et la qualite de suivi.',
        choices: [
          { label: 'Pour convertir sans perdre les leads tiedes', correct: true, note: 'Oui: plus de constance, plus de vitesse commerciale.' },
          { label: 'Pour arreter toute communication humaine', correct: false, note: 'Non: automation + humain = meilleur duo.' },
          { label: 'Uniquement pour envoyer plus de mails', correct: false, note: 'Le volume sans segmentation degrade la conversion.' },
        ],
      },
    ];

    const finishUnlock = () => {
      localStorage.setItem('mindcom_unlocked_v1', 'true');
      body.classList.remove('locked');
      unlockOverlay.remove();
    };

    const renderQuestion = (index) => {
      const question = questions[index];
      if (!question) return;

      unlockTitle.textContent = question.title;
      unlockTip.textContent = question.tip;
      unlockFeedback.textContent = '';
      unlockFeedback.classList.remove('is-warn');
      unlockStep.textContent = `Question ${index + 1}/${questions.length}`;
      unlockBar.style.width = `${(index / questions.length) * 100}%`;
      unlockOptions.innerHTML = '';

      question.choices.forEach((choice) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'unlock-choice';
        button.textContent = choice.label;

        button.addEventListener('click', () => {
          if (!choice.correct) {
            unlockFeedback.textContent = choice.note;
            unlockFeedback.classList.add('is-warn');
            return;
          }

          unlockFeedback.textContent = choice.note;
          unlockFeedback.classList.remove('is-warn');

          setTimeout(() => {
            const nextIndex = index + 1;
            if (nextIndex < questions.length) {
              renderQuestion(nextIndex);
              return;
            }

            unlockBar.style.width = '100%';
            unlockStep.textContent = 'Challenge complete';
            unlockTitle.textContent = 'Site deverrouille';
            unlockTip.textContent = 'Excellent. Tu peux maintenant explorer le portfolio complet.';
            unlockFeedback.textContent = 'Tu viens de valider les bases growth de Mind\'com.';
            unlockOptions.innerHTML = '<button class="btn btn-primary" type="button" data-unlock-enter>Entrer sur le site</button>';
            unlockReset.hidden = false;

            const enterButton = unlockOverlay.querySelector('[data-unlock-enter]');
            if (enterButton) {
              enterButton.addEventListener('click', finishUnlock);
            }
          }, 380);
        });

        unlockOptions.appendChild(button);
      });
    };

    if (localStorage.getItem('mindcom_unlocked_v1') === 'true') {
      unlockOverlay.remove();
    } else {
      body.classList.add('locked');
      renderQuestion(0);
    }

    if (unlockReset) {
      unlockReset.addEventListener('click', () => {
        localStorage.removeItem('mindcom_unlocked_v1');
        unlockReset.hidden = true;
        body.classList.add('locked');
        renderQuestion(0);
      });
    }
  }

  document.querySelectorAll('[data-year]').forEach((element) => {
    element.textContent = `${new Date().getFullYear()}`;
  });
})();

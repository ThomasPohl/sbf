import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { OVERVIEW_URL } from './services/question-service';
import { questions, sbfSee } from './testing';

describe('App', () => {
  let http: HttpTestingController;
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter(routes, withComponentInputBinding()),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => vi.useRealTimers());

  const page = () => harness.routeNativeElement!;
  const text = () => page().textContent!;
  const button = (label: string) =>
    [...page().querySelectorAll('button')].find((element) => element.textContent!.trim() === label)!;
  const settle = async () => {
    await new Promise((resolve) => setTimeout(resolve));
    harness.detectChanges();
  };
  const click = (element: HTMLElement) => {
    element.click();
    harness.detectChanges();
  };

  async function open(path: string, categories: Record<string, unknown>, shortName = 'SBF See') {
    await harness.navigateByUrl(`/exam/${encodeURIComponent(shortName)}${path}`);
    harness.detectChanges();
    http.expectOne(OVERVIEW_URL).flush([
      {
        name: shortName,
        shortName,
        categories: Object.keys(categories).map((name) => ({ name, url: `/${name}` })),
        distribution: '/distribution',
      },
    ]);
    await settle();
    for (const [name, data] of Object.entries(categories)) {
      http.expectOne(`/${name}`).flush(data as object);
    }
    // This is what elwis-json published while the sheets were broken
    http.expectOne('/distribution').flush({});
    await settle();
  }
  const see = () => Object.fromEntries(sbfSee().categories.map(({ name, questions }) => [name, questions]));

  it('shows an error and loads again on request', async () => {
    await harness.navigateByUrl('/exam');
    harness.detectChanges();
    http.expectOne(OVERVIEW_URL).error(new ProgressEvent('error'));
    await settle();
    expect(text()).toContain('konnten nicht geladen werden');

    click(button('Erneut versuchen'));
    await settle();
    http.expectOne(OVERVIEW_URL).flush([{ name: 'Sportboot See', shortName: 'SBF See', categories: [] }]);
    await settle();
    expect(text()).toContain('Sportboot See');
  });

  it('does not offer to learn an exam without questions', async () => {
    await open('', { Navigation: [] }, 'SKS');
    expect(text()).toContain('noch keine Fragen');
    expect(text()).not.toContain('Lernen');
  });

  it('checks an answer and saves the progress', async () => {
    await open('/learning', { Alle: questions(1, 1) });
    const right = [...page().querySelectorAll('label')].find((label) => label.textContent!.includes('richtig'))!;
    click(right.querySelector('input')!);
    click(button('Prüfen'));

    expect(right.querySelector('.correct')).not.toBeNull();
    expect(localStorage.getItem('exam_SBF See_question_1_correct_count')).toBe('1');
    click(button('Weiter'));
    expect(button('Prüfen').disabled).toBe(true);
  });

  it('lets the learner rate open questions', async () => {
    const gif = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
    await open('/learning', {
      Alle: [
        {
          id: '1',
          text: 'Was ist Lee?',
          imageSrc: gif,
          moreImages: [gif],
          answers: [],
          modelAnswer: 'Windabgewandt',
          modelAnswerImages: [gif],
        },
      ],
    });
    expect(page().querySelectorAll('img')).toHaveLength(2);
    expect(text()).not.toContain('Windabgewandt');
    click(button('Antwort zeigen'));
    expect(text()).toContain('Windabgewandt');
    expect(page().querySelectorAll('img')).toHaveLength(3);
    click(button('Gewusst'));
    expect(localStorage.getItem('exam_SBF See_question_1_correct_count')).toBe('1');
    expect(text()).not.toContain('Windabgewandt');
  });

  it.each([
    { wrong: 5, result: 'Bestanden' },
    { wrong: 6, result: 'Nicht bestanden' },
  ])('ends with "$result" after $wrong wrong specific questions', async ({ wrong, result }) => {
    await open('/test', see());
    click(button('Starten'));
    for (let i = 0; i < 30; i++) {
      const pickWrong = i >= 7 && i < 7 + wrong;
      const label = [...page().querySelectorAll('label')].find(
        (element) => element.textContent!.includes('falsch') === pickWrong,
      )!;
      click(label.querySelector('input')!);
      expect(page().querySelector('.correct, .wrong')).toBeNull();
      click(button('Weiter'));
    }
    click(button('Prüfung abgeben'));

    expect(page().querySelector('[role=status] h2')!.textContent).toBe(result);
    expect(page().querySelectorAll('app-question-card')).toHaveLength(wrong);

    await harness.navigateByUrl('/exam/SBF%20See/stats');
    await settle();
    expect(page().querySelector('.tests')!.textContent).toContain(result);
    expect(page().querySelector('.tests')!.textContent).toContain(`${30 - wrong} von 30 richtig`);
    expect(page().querySelectorAll('details')).toHaveLength(wrong);
  });

  it('shows statistics before anything was answered', async () => {
    await open('/stats', see());
    expect(text()).toContain('0 von 285 Fragen gelernt');
    expect(text()).toContain('Gezählt wird ab deiner nächsten Antwort');
    expect(text()).toContain('Noch keine Ergebnisse');
    expect(page().querySelector('details')).toBeNull();
  });

  it('hands in the test when the time is up', async () => {
    await open('/test', see());
    vi.useFakeTimers();
    click(button('Starten'));
    vi.advanceTimersByTime(59 * 60_000);
    harness.detectChanges();
    expect(page().querySelector('[role=timer]')!.textContent).toBe('1:00');
    vi.advanceTimersByTime(60_000);
    harness.detectChanges();
    expect(text()).toContain('Nicht bestanden');
    expect(localStorage.length).toBe(0);
  });
});

# DoOferty · Proponly

Pracownia ofert dla freelancerów. Użytkownik zapisuje źródło informacji o firmie, potwierdza jej potrzebę, a następnie przygotowuje zakres usługi, wiadomość i demonstrację strony.

**Technologie**  
React · TypeScript · Zod · Drizzle ORM · SQLite / D1

## Kod do przejrzenia

Model szansy sprzedażowej i walidacja danych, strategie przygotowania ofert oraz edytor przykładu.

- [offer-strategies.ts](offer-strategies.ts)
- [product.ts](product.ts)
- [example-editor.tsx](example-editor.tsx)

## Źródła aplikacji

[source.zip](source.zip) zawiera kod z oryginalnym układem katalogów. Rozpakuj archiwum i przejdź do katalogu z plikiem `package.json`. Projekt korzysta z Node.js 22.13 lub nowszego. Po zainstalowaniu zależności wybrany test uruchomisz poleceniem

```sh
node --test tests/product.test.mjs
```

Publikacja portfolio zawiera kod aplikacji. Integracje z usługami zewnętrznymi wymagają własnej konfiguracji.

Przykład oferty korzysta z materiałów własnego projektu Nocne Akta.

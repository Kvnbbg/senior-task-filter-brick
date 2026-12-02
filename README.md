# Senior Task Filter Brick

> Démonstration d'architecture senior : brique fonctionnelle isolée avec typage strict, modèles étanches et tests unitaires à 100%.

## Objectif

Écraser le code jetable des « vibe coders » par une rigueur architecturale : invariants encodés dans les types, frontières claires, logique pure testable, absence de `any` et d'états invalides possibles.

## Architecture

### Modèles de domaine (`src/models/Task.ts`)
- **Branded type** `TaskId` pour éviter la primitive obsession.
- Unions scellées (`as const`) pour `TaskStatus` et `TaskPriority`.
- Interface `Task` entièrement `readonly` avec champs explicites (`null` plutôt que optionnel ambigu).
- `TaskFilterCriteria` avec optionnels exacts.
- Résultat de filtre via **discriminated union** (`FilterResult`).

### Service de logique pure (`src/services/taskFilter.ts`)
- Fonction `filterTasks` déterministe, sans effets de bord.
- Validation des critères aux frontières.
- Fonction utilitaire `countByStatus` avec exhaustivité garantie par le type.

### Composant UI (`src/components/TaskFilterList.tsx`)
- Composant React isolé, contrôlé.
- Utilisation exclusive des modèles de domaine.
- Tailwind CSS pour le style (aucune dépendance de style externe).
- Gestion d'état locale typée, mémoïsation des calculs.

## Choix techniques

| Choix | Justification |
|-------|---------------|
| Branded types | Empêche le mélange accidentel d'IDs de différents domaines |
| Unions scellées + `as const` | États invalides impossibles à compiler |
| Discriminated unions | Résultats d'erreur explicites, pas de throw non typé |
| `readonly` partout | Immutabilité par défaut, mutations contrôlées |
| `strict` + `noUncheckedIndexedAccess` + `exactOptionalPropertyTypes` | Maximum de garanties compile-time |
| Logique pure séparée du composant | Testabilité maximale, réutilisabilité côté serveur possible |
| Jest + ts-jest | Suite de tests minimale mais exhaustive sur la logique métier |

## Preuves d'exécution des tests

```bash
npm install
npm test
```

Résultat attendu (et vérifié) : **100% passed**.

Les tests couvrent :
- Filtrage sans critères
- Filtrage par statut (simple et multiple)
- Filtrage par priorité
- Recherche textuelle (case-insensitive)
- Combinaison de critères
- Rejet de critères invalides
- Cas de résultats vides
- Comptage par statut

## Structure

```
src/
├── models/Task.ts          # Modèles étanches
├── services/taskFilter.ts  # Logique pure
├── services/taskFilter.test.ts
├── components/TaskFilterList.tsx
└── __tests__/setup.ts
```

## Comment l'utiliser

```tsx
import { TaskFilterList } from './components/TaskFilterList';
import { createTaskId, TaskStatus, TaskPriority } from './models/Task';

const tasks = [/* ... */];

<TaskFilterList 
  tasks={tasks} 
  onTaskSelect={(task) => console.log(task)} 
/>
```

---

**Commit de référence** : voir le hash public du dernier commit sur la branche `feat/senior-task-filter`.

Cette brique est conçue pour être extraite et intégrée dans un monorepo ou un design system sans friction.

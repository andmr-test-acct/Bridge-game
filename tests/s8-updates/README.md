# Earlier acceptance tests for the S8 build

Apply once from the repository root in a separate build commit.

```sh
git apply --check tests/s8-updates/earlier-tests.patch
git apply tests/s8-updates/earlier-tests.patch
git add tests/acceptance/m05/vehicle-picker.spec.ts tests/acceptance/m18/train.test.ts
git rm -r tests/s8-updates
```

AC-M5-20 adds the sixth choice with the full label Monster truck (8.2 t). AC-M18-22 appends the ID and AC-M18-23 keeps Train last. The build also updates the unit expectations in tests/unit/core/vehicles.test.ts separately.

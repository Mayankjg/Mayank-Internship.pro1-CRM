# FoodChow Teams API Postman Testing

Import these two files into Postman:

- `docs/foodchow-teams.postman_collection.json`
- `docs/foodchow-teams.postman_environment.json`

Then select the `FoodChow CRM - Teams API` environment and update:

- `baseUrl`: for example `http://localhost:3000`
- `jwtToken`: your JWT only, without `Bearer`
- `orgId`: organization UUID
- `userId` and `managerUserId`: valid user UUIDs

Recommended order:

1. Run `Create Team Unit`.
2. Copy or auto-captured `unitId` into `parentTeamId` if needed.
3. Run `Create Child Team`.
4. Run member, role, status, invite, move, list, and delete requests.

The collection uses `Authorization: Bearer {{jwtToken}}` at collection level.

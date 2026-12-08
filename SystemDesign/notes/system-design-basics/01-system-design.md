# System Design

> System design is the process of deciding what parts a system needs, how they connect and how the complete system will work reliably.

Remember:

```text
System Design = Requirements + Components + Connections + Quality
```

- **Requirements:** What must the system do?
- **Components:** What building blocks are needed?
- **Connections:** How do the components communicate?
- **Quality:** Can the system scale, remain available and stay secure?

House example:

- Requirements: bedrooms, kitchen and parking.
- Components: rooms, doors, pipes and electricity.
- Architecture: where each part is placed and connected.
- Interface: how people use doors, switches and rooms.

Software example: a food-delivery system contains a frontend, order service, payment service, delivery service and database.

## HLD and LLD

- **HLD:** Big-picture architecture—major components and connections.
- **LLD:** Implementation details—APIs, data models, classes and component behavior.

Memory rule:

> HLD = what and why. LLD = how.

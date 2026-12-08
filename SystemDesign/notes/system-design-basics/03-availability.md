# Availability

> Availability means whether a system is accessible and working when users need it.

```text
Availability = Uptime / Total time × 100
```

Example: a service working for 999 of 1,000 hours has `99.9%` availability.

| Availability | Approximate yearly downtime |
| --- | ---: |
| 99% | 3.65 days |
| 99.9% | 8.76 hours |
| 99.99% | 53 minutes |
| 99.999% | 5 minutes |

Ways to improve availability:

- Run multiple servers behind a load balancer.
- Use health checks and automatic failover.
- Replicate databases and important data.
- Serve cached assets through a CDN.
- Monitor failures and alert quickly.
- Use graceful degradation so one failed feature does not stop everything.

Availability asks, “Can I use it now?” Reliability asks, “Does it consistently produce the correct result?”

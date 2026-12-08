# IntersectionObserver

`IntersectionObserver` informs JavaScript when an element enters or leaves a viewport or scroll container.

```javascript
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;

    console.log(entry.target, "entered the viewport");
    observer.unobserve(entry.target);
  });
});

document.querySelectorAll(".observe-me").forEach((element) => {
  observer.observe(element);
});
```

Important values:

- `entry.target`: observed element.
- `entry.isIntersecting`: whether it intersects the observation area.
- `entry.intersectionRatio`: visible portion from `0` to `1`.
- `observe(element)`: start watching.
- `unobserve(element)`: stop watching.

Useful options:

```javascript
const observer = new IntersectionObserver(callback, {
  root: null,          // Browser viewport
  rootMargin: "200px", // Trigger shortly before visibility
  threshold: 0.5,     // Trigger around 50% visibility
});
```

Common uses: custom lazy loading, infinite scrolling, animations, analytics and video pause/play.

In the practice demo, native `loading="lazy"` loads the images. `IntersectionObserver` only records when they enter the viewport.

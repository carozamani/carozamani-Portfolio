import { testimonialsApi } from './adminApi';
import { createRemoteCollection } from './remoteCollection';

const { store, useCollection } = createRemoteCollection({
  getId: (testimonial) => testimonial.id,
  source: testimonialsApi,
});

export const testimonialStore = store;
export const useTestimonials = useCollection;

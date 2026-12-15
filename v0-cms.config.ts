import { z } from 'zod'
import { defineCollection, defineConfig, fields } from 'v0-cms/config'

const portfolioSchema = z.object({
  name: z.string(),
  handle: z.string(),
  roles: z.array(z.string()),
  tagline: fields.textarea(),
  email: fields.email(),
  linkedin: fields.url(),
  about: fields.markdown(),
  location: z.string(),
  focus: z.string(),
  status: z.string(),
  profileSlides: z.array(z.string()),
  education: z.array(z.string()),
  experience: z.array(z.string()),
  securitySkills: z.array(z.string()),
  backendSkills: z.array(z.string()),
  frontendSkills: z.array(z.string()),
  projects: z.array(z.string()),
  services: z.array(z.string()),
  certifications: z.array(z.string()),
  highlights: z.array(z.string()),
})

export default defineConfig({
  collections: {
    portfolio: defineCollection({
      label: 'Portfolio',
      body: false,
      titleField: 'name',
      schema: portfolioSchema,
    }),
  },
})

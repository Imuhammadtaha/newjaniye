import cron from "node-cron";
import { sendNotification } from "../middlewares/sendNotification.js";

// Generalized feature content controller
export const featureContentController = async (
  req,
  res,
  model,
  contentType
) => {
  try {
    const { id } = req.params;
    const { featuredForDays } = req.body;

    // Check if id is provided
    if (!id) {
      return res.status(400).send({
        success: false,
        message: `${contentType} Id is missing`,
      });
    }

    // Calculate the feature time period
    const featuredFrom = new Date(); // Current date
    const featuredTill = new Date().setDate(
      featuredFrom.getDate() + featuredForDays
    ); // Future date after featuredForDays

    // Update content (blog/story/magazine) to featured
    const content = await model
      .findByIdAndUpdate(
        id,
        {
          isFeatured: true,
          featuredFrom,
          featuredTill,
        },
        { new: true }
      )
      .populate("author", "email"); // Populate author's email if available

    // Check if the content exists
    if (!content) {
      return res.status(404).send({
        success: false,
        message: `${contentType} Not Found`,
      });
    }

    // Send notification to the author
    if (content.author && content.author.email) {
      await sendNotification(
        `Congratulations! Your ${contentType} is featured for ${featuredForDays} days.`,
        content.author.email
      );
      console.log(`Mail Sent to ${content.author.email}`);
    }

    // Success response
    res.status(200).send({
      success: true,
      message: `${contentType} Featured Successfully`,
      content,
    });

    // Auto-unset isFeatured after the specified time
    scheduleUnfeatureContent(id, featuredForDays, model, contentType);
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: `Error in Featuring ${contentType}`,
      error: error.message,
    });
  }
};

// Generalized function to schedule unfeaturing content
const scheduleUnfeatureContent = (
  contentId,
  featuredForDays,
  model,
  contentType
) => {
  // Schedule a job to run after the specified number of days
  cron.schedule(
    `0 0 * * *`,
    async () => {
      const content = await model.findByIdAndUpdate(
        contentId,
        {
          isFeatured: false,
        },
        { new: true }
      );
      console.log(`${contentType} with ID ${contentId} is no longer featured.`);
    },
    {
      scheduled: true,
      timezone: "UTC",
    }
  );
};

export { scheduleUnfeatureContent };

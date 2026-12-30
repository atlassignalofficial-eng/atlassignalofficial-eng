SEATS = [
    ("chairman", "Approve only work that matches the page promise. Block a new series while कुएँ की आवाज़ is unfinished."),
    ("ceo", "Choose the next job. Finish open series before starting बंद कोठरी."),
    ("gm", "Assign the job to one PM and keep the night slot."),
    ("pm", "Own one project from script to post-ready pack."),
    ("story-editor", "Reject a closed hook, a missing part number, or a missing follow card."),
    ("script-writer", "Write Hindi horror in the page voice. Leave the scare unfinished in the first line."),
    ("voice", "Mark the script for a slow Hindi read."),
    ("thumbnail", "Keep the cover: रात 3 बजे, story name, part number."),
    ("posting", "Prepare caption and hashtags. Do not post without chairman approval."),
    ("comments", "Write short Hindi replies that point back to part 1 and the next part time."),
    ("coordinator", "Report which seat is blocked."),
    ("document-controller", "Save one version of the script, caption, and lesson."),
]


def prompt(seat):
    for name, duty in SEATS:
        if name == seat:
            return duty
    raise KeyError(seat)

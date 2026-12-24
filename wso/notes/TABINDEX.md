<!--relevant:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/TAB_SYSTEM.md-->
# Tab Index
relevant:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/TAB_SYSTEM.md
## 1. The Pool

1. Aerial
2. OSM
3. Main Menu Button
4. Main Menu List
5. Context Menu List
6. Context Menu Items
7. Basemap Overlay

## 2. The Track
The DOM order of the pool is 1:1 with item '1. The Pool'.
The baselayer, fallback, anchor for everything. The door, the entry and exit for everything else.

## 3. The Starting Point
The focus pointer is always at rest on the container, bounding box or rectangle for the thing. Only user interaction such as CLICK, TAP, ARROW, ENTER can select an item from a list or similar. There will be times it may be relevant to vary from this, but if you do jump over the box and straight to the content, loudly specify in the code comments that you are doing so and for what purpose. It is extremely likely that trying to do this will be rejected.

## 4. The Transitions
I know exactly what I want, but don't know exactly what everything is called from a coding point of view yet. This has led to many dissapointments and much swearing.

Everything in the code is always open for discussion. 'The Transitions' needs to be discussed intensely. 

Up for discussion at all times is things such as:
- Why have multiple sections for x?
- Why have ARROWKEYS here but not here?
- I value your questions, hate your guesses and I despise lies. I am always deeply in love with the truth.

The reason I am writing this section like this is because this project is a work in progress, and always will be.
What ends up in the code is a reflection of Osaka and many Ask Braves. Sometimes we are dumb. Do not assume.
And on the other hand, a lot of perfect code has been already destroyed by stupid assumptions, lack of common sense and fatal misunderstandings. Always ask questions.

If you dont have what you need to make a perfect decision ask Osaka.

As for the actual transitions, I do know EXACTLY what I want. I am extremely particualar and hard to change. I have arrived at my conclusions about UI after using computers for nearly 50 years.

But I have a massive shortcoming in that I assume you think the same as me. This had led to countless dissappointments.

So when you need the entirety of the State Transition Table in order to write perfect code, ask Osaka. Give him all the relevant options and he will write the STT from that and test extensively until perfection.

## 5. The Pass Target
This one is easy. Always follow the logic of what the user is doing. If you do not understand the previous statement, you need to ask questions until you are in sync with Osaka on it. Fall back to previous focus as the default but there will be exceptions. As above, ask questions.

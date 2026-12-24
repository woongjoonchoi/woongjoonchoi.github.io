---
title: 'Network Cable'
description: 'Networking Cable'
---

There are many devices connected to each other. How are these devices connected? We connect them with cables and then transmit data. But there are a great many kinds of cables.


# Copper cable

A copper cable is made up of several wire pairs, and it sends and receives binary data through differences in voltage. Copper cables also come in several kinds, such as Cat5, Cat5e and Cat6, and there are differences between them. 

## Copper Difference

Differences in physical characteristics lead to differences in transfer rate and usable length.

### how twisted

![The noise that an untwisted, a loosely twisted and a tightly twisted pair pick up from a pulse in a neighbouring wire](figure:network/twisted-pair "Why twisting reduces crosstalk. Computed for an idealised cable, with the noise of the untwisted pair set to 100 %.")

The transfer rate differs depending on how the twisted pairs are arranged. How resistant the cable is to external interference also differs. The current trend is a shift from Cat5 to Cat5e and Cat6. 

### crosstalk

Crosstalk is when, with several wires, an electrical pulse detected on one wire affects another wire. Crosstalk occurs less in Cat5e than in Cat5. Because of crosstalk, the receiving end cannot understand the data, which causes a network error. There is a solution where a higher level protocol detects the missing data and sends it again, but it takes too much time.

Since less crosstalk occurs in Cat5e, the retransmission rate goes down. In other words, more data is sent on average. Performance goes in the order Cat5, Cat5e, Cat6: the larger the number, the better. The cable length, however, is longer the smaller the number.


# Fiber Cable

This is a cable made of glass as thick as a human hair. It transmits light. While a copper cable represents 0 and 1 by differences in voltage, a fiber cable represents 0 and 1 by pulses of light. Fiber is used in places with a lot of electromagnetic interference. Crosstalk occurs with copper, but with a fiber cable in normal condition it does not.  

## Fiber vs Copper in performance perspective

Fiber is faster than copper, and it can also transmit over relatively longer distances than copper without data loss. However, fiber is more expensive than copper and breaks more easily.

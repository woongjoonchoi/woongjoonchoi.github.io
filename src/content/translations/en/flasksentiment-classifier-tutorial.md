---
title: 'Flask: Sentiment Classifier tutorial'
description: 'Huggingface Deployment using Flask'
---

## Flask:Sentiment Classifier tutorial

I am going to build an ODQA system and actually deploy it. But I have never deployed anything, so I want to try deploying to the web first. I have no background knowledge of how a deep learning model is deployed with Flask, so I did a simple sentiment classifier tutorial to quickly build a high-level view in a top-down way. I plan to extend this to deploying the odqa system.


## Flask app

![A request to ip/predict is routed to the function predict in the Flask app, and the response returns to the browser](figure:system/flask-app "Routes in the Flask app.")

The architecture of the app in the tutorial I did is as above. You set up a route called predict, and it works by exchanging requests at the URL root/predict. (I don't know much about the web, so my wording may be inaccurate. Feedback is welcome.)


```python
app = Flask(__name__)

...
@app.route("/predict")
def predict() :
...

	return ..
if __name__ == "__main__":
	....
	
	
    app.run()

```

When the `app.run()` line is executed, the site is built on a local server. If you type `@app.route("/predict")` and define a function called predict below it, then going to the path root/predict runs the function predict.


## Predict route

![Pipeline that reads the sentence from the request, predicts with the model and returns the probabilities as JSON](figure:system/predict-route "How /predict handles one request.")

I expressed the behavior of the predict function as a pipeline. 

```python
def predict() :
    sentence = request.args.get("sentence")
    positive_prediction = sentence_prediction(sentence)
    negative_prediction = 1- positive_prediction

    # print(sentence)
    response = {}

    #TypeError: Object of type Tensor is not JSON serializable   type change str
    response["response"] = {
        "positive" : str(positive_prediction),
        "negative" : str(negative_prediction),
        "sentence" : str(sentence)
    }
    return flask.jsonify(response)
```

At the /predict path, the request is received with `request.args.get("sentence")`. If you type `ip/predict?sentence = i love ai  ` into the address bar, the string 'i love ai' is assigned to sentence. Inference is then run on it through the function sentence_prediction. The result is stored in a dict called response and returned with `flask.jsonify(response)`. 

![image](https://user-images.githubusercontent.com/50165842/144747416-08b47571-916f-46f6-b513-86b99675f03c.png)


## Sentence Prediction

![Pipeline in which a sentence becomes tokens, ids and tensors, passes through the model, and a sigmoid turns the output into a probability](figure:system/sentence-prediction "Predicting one sentence. The logit 7.50 is computed back from the probability 0.9994 in the output above.")

```python
def sentence_prediction(sentence) :
    tokenizer = config.TOKENIZER
    max_length = config.MAX_LEN
    review = str(sentence)
    review = " ".join(review.split())

    inputs = tokenizer.encode_plus(
        review,
        None,
        add_special_tokens=True,
        max_length=max_length,
        pad_to_max_length=True,
    )

    ids = inputs["input_ids"]
    mask = inputs["attention_mask"]
    token_type_ids = inputs["token_type_ids"]


    ids = torch.tensor(ids, dtype=torch.long).unsqueeze(0)
    mask = torch.tensor(mask, dtype=torch.long).unsqueeze(0)
    token_type_ids = torch.tensor(token_type_ids, dtype=torch.long).unsqueeze(0)


    ids = ids.to(DEVICE, dtype=torch.long)
    token_type_ids = token_type_ids.to(DEVICE, dtype=torch.long)
    mask = mask.to(DEVICE, dtype=torch.long)


#  need to change the output type cpu().detach().numpy()
    outputs = MODEL(ids=ids, mask=mask, token_type_ids=token_type_ids)

    outputs = torch.sigmoid(outputs).cpu().detach().numpy()
    return outputs[0][0]
```


This is the pipeline of sentence_prediction. It is exactly the same as the process of evaluating a model. The sentence received through the request is tokenized, converted into a tensor, and passed to the Model as input. Since I had put the Model on the GPU on the server, I moved the output tensor from the GPU to the CPU, and since I was not going to compute gradients, I used `detach` to remove it from the current graph. I then used this to compute the softmax value.

## Model

```python
MODEL = None
DEVICE = "cuda"


if __name__ == "__main__":
    MODEL = BERTBaseUncased()
    # MODEL = nn.DataParallel(MODEL)
    MODEL.load_state_dict(torch.load(config.MODEL_PATH))
    MODEL.to(DEVICE)
    MODEL.eval()
    app.run()
```

I use only one model and thought it would never need to change, so I declared a global variable, MODEL.  In this example I saved the model as a binary file and loaded it, but I thought that next time it would be better to save it as a tensor and load that


## Goal

![An orchestrator hands requests to several request processors, which all talk to one database](figure:system/request-architecture "The request-based architecture that is the goal.")

The goal is to design a request-based architecture in which several request processors communicate with the db through a request orchestrator.

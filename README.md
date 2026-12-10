# Researching IGSN IDs

## contents

* [overview-IGSN.md](overview-IGSN.md)
* [landscape-analysis.md](landscape-analysis.md)
* [Datacite Registration Demo](datacite-registration-poc) - Bare bones application that registers IGSNs at Datacite
* [IGSN-platform-requirements.md](IGSN-platform-requirements.md)

Research code and documents:

* [IGSN_Services_Architecture.md](IGSN_Services_Architecture.md) - brainstorm doc on possible architecture for IGSN IDs services
* [IGNS-explore.ipynb](IGNS-explore.ipynb) - exploring IGSN information and organization through Datacite API
  * produces: [igsn_catalogs_ids.csv](igsn_catalogs_ids.csv) containing some IGSNs per catalog
* [IGSN-DataCite-metadata.ipynb](IGSN-DataCite-metadata.ipynb) 
  * downloads IGSN IDs metadata records listed in, [igsn_catalogs_ids.csv](igsn_catalogs_ids.csv) and stores them in [IGSN-DataCite-metadata/](IGSN-DataCite-metadata/) ie. [IGSN-DataCite-metadata/10.71928/m-202600319-n00016.json](IGSN-DataCite-metadata/10.71928/m-202600319-n00016.json)

Internal documents:

* [Workshop-Task1-2026](https://knaw.sharepoint.com/:w:/s/PRJ-GeoFAIR/cQrhnkR-3Qe1R7-IXtkD3f8MEgUC8Gzxq7xAJsb-5khCfQmOQA)


For jupyternotebooks, install python [requirements.txt](requirements.txt) `pip install -r requirements.txt`


---

Andre Castro, Daan Janssen </br>
(DANS) </br>
2026

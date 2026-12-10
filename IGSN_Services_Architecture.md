# Architecture

## Idea1: IGSN ID distributed minting interface & centralized search interface

What if the IGSN ID interfaces are split and 2 types:

* minting interface: distributed (Yoda like)
  * each organization runs its own instance
  * each organization interface DataCite Fabrica with its credencials and IGSN catalog 
  * each organization mints and is responsible for its own IGSN records in Datacite

* browsing and search interface: centralized
  * indexes datasets from (all?some of?) the Dutch IGSN Catalogs
  * good search
  * search facets
  * displays each IGSN metadata in a landing page
  * can provide landing pages URLs

![media/distrib-architecture.svg](media/distrib-architecture.svg)

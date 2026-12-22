# Programming APIs

## API Naming Conventions

The naming and access conventions for pyACL APIs are as follows:

1. They are usually called via `acl.<submodule>.<function_name>`, for example `acl.rt.create_stream` and `acl.mdl.load_from_file_with_mem`.
2. Function names use lowercase letters, with words separated by underscores.
3. Some APIs are located directly under the `acl` module, for example `acl.init`.

For specific API names, refer to the API reference.

## API Classes

The correspondence between common functional categories and Python submodules is as follows:

| API Class| Python Submodule| Description|
| --- | --- | --- |
| runtime | rt | Runtime|
| DVPP | media, himpi | Digital Vision Pre-Processing|
| AIPP | mdl | AI Pre-Processing|
| CBLAS | blas | Basic Linear Algebra Subprograms|
| model | mdl | Model inference|
| OP | op | Operator execution|
| fv | fv | Feature vector retrieval|
| Profiling | prof | Profiling configurations|

>[!NOTE]
>
> The submodules in the table are accessed via `acl.<submodule>`. Functional categories and submodules do not necessarily correspond one-to-one; for example, both the AIPP APIs and the model inference APIs are located in `acl.mdl`, and the AIPP parameter setting APIs include `acl.mdl.set_aipp_by_input_index`.

## Variable Naming

In the code examples provided in this guide, a variable with an underscore (_) suffix (for example, *_deviceId_*) is private to the corresponding class.
